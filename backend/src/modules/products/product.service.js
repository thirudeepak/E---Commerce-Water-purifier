import { Op } from 'sequelize';
import {
  Product,
  Category,
  Brand,
  ProductImage,
  ProductAttribute,
  sequelize
} from '../../models/index.js';
import { CloudinaryService } from '../../integrations/cloudinary/cloudinary.service.js';
import { FirestoreRealtimeService } from '../../integrations/firebase/firestore.service.js';

export class ProductService {
  /**
   * Sanitizes pricing based on the caller's verified role and dealer status.
   * Only ADMIN or APPROVED DEALER can view wholesale dealer_price.
   */
  static formatProductForUser(product, user) {
    const raw = product.toJSON ? product.toJSON() : { ...product };

    const isApprovedDealer = user && user.role === 'DEALER' && user.dealer_profile && user.dealer_profile.approval_status === 'APPROVED';
    const isAdmin = user && user.role === 'ADMIN';

    if (!isAdmin && !isApprovedDealer) {
      delete raw.dealer_price; // Redact wholesale pricing from customers and guests
    }

    return raw;
  }

  /**
   * List products with search, multi-filters, sorting, and pagination.
   */
  static async listProducts(query = {}, user = null) {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 12));
    const offset = (page - 1) * limit;

    const where = {};

    // Filter by status (default to ACTIVE + OUT_OF_STOCK for customers, all for Admin unless requested)
    if (query.status && query.status !== 'ALL') {
      where.status = query.status;
    } else if (user && user.role === 'ADMIN') {
      // Admin sees all statuses when status is ALL or unspecified
    } else {
      where.status = { [Op.in]: ['ACTIVE', 'OUT_OF_STOCK'] };
    }

    // Keyword search (name, description, SKU, technology)
    const rawSearch = (query.search || query.q || '').trim();
    if (rawSearch !== '') {
      const searchTerm = `%${rawSearch}%`;
      where[Op.or] = [
        { name: { [Op.like]: searchTerm } },
        { description: { [Op.like]: searchTerm } },
        { sku: { [Op.like]: searchTerm } },
        { technology: { [Op.like]: searchTerm } }
      ];
    }

    // Category filter
    if (query.category_id) {
      where.category_id = query.category_id;
    } else if (query.category_slug) {
      const cat = await Category.findOne({ where: { slug: query.category_slug } });
      if (cat) where.category_id = cat.id;
    }

    // Brand filter
    if (query.brand_id) {
      where.brand_id = query.brand_id;
    }

    // Product Type filter
    if (query.product_type) {
      where.product_type = query.product_type;
    }

    // Price range filters
    if (query.min_price || query.max_price) {
      where.retail_price = {};
      if (query.min_price) where.retail_price[Op.gte] = parseFloat(query.min_price);
      if (query.max_price) where.retail_price[Op.lte] = parseFloat(query.max_price);
    }

    // In stock filter
    if (query.in_stock === 'true') {
      where.stock_quantity = { [Op.gt]: 0 };
    }

    // Sorting
    let order = [['id', 'DESC']];
    if (query.sort === 'price_asc') order = [['retail_price', 'ASC']];
    if (query.sort === 'price_desc') order = [['retail_price', 'DESC']];
    if (query.sort === 'name_asc') order = [['name', 'ASC']];
    if (query.sort === 'name_desc') order = [['name', 'DESC']];
    if (query.sort === 'oldest') order = [['id', 'ASC']];

    const { count, rows } = await Product.findAndCountAll({
      where,
      limit,
      offset,
      order,
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
        { model: Brand, as: 'brand', attributes: ['id', 'name', 'logo_url'] },
        { model: ProductImage, as: 'images', attributes: ['id', 'image_url', 'sort_order'] }
      ],
      distinct: true
    });

    const formattedProducts = rows.map((product) => this.formatProductForUser(product, user));

    return {
      products: formattedProducts,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    };
  }

  /**
   * Get single product by ID or slug.
   */
  static async getProductByIdOrSlug(identifier, user = null) {
    const isNumeric = /^\d+$/.test(identifier);
    const where = isNumeric ? { id: identifier } : { slug: identifier };

    const product = await Product.findOne({
      where,
      include: [
        { model: Category, as: 'category' },
        { model: Brand, as: 'brand' },
        { model: ProductImage, as: 'images', order: [['sort_order', 'ASC']] },
        { model: ProductAttribute, as: 'attributes' }
      ]
    });

    if (!product) return null;
    return this.formatProductForUser(product, user);
  }

  /**
   * Create a new product with images and attributes (Admin).
   */
  static async createProduct(data, primaryFile, galleryFiles = []) {
    return await sequelize.transaction(async (t) => {
      let imageUrl = data.image_url || null;
      let cloudinaryPublicId = null;

      // 1. Upload primary image to Cloudinary if provided
      if (primaryFile && primaryFile.buffer) {
        const uploadResult = await CloudinaryService.uploadImage(primaryFile.buffer, 'water_purifier/products');
        imageUrl = uploadResult.secure_url;
        cloudinaryPublicId = uploadResult.public_id;
      }

      // Generate unique slug
      const baseSlug = (data.name || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const uniqueSuffix = Math.random().toString(36).substring(2, 6);
      const slug = data.slug || `${baseSlug}-${uniqueSuffix}`;

      // 2. Insert main Product
      const product = await Product.create(
        {
          category_id: data.category_id,
          brand_id: data.brand_id || null,
          sku: data.sku || `WP-${Date.now().toString().slice(-6)}`,
          name: data.name,
          slug,
          description: data.description || '',
          retail_price: parseFloat(data.retail_price) || 0.00,
          dealer_price: parseFloat(data.dealer_price) || 0.00,
          stock_quantity: parseInt(data.stock_quantity, 10) || 0,
          product_type: data.product_type || 'PHYSICAL',
          status: data.status || 'ACTIVE',
          image_url: imageUrl,
          cloudinary_public_id: cloudinaryPublicId
        },
        { transaction: t }
      );

      // 3. Process gallery images
      if (galleryFiles && galleryFiles.length > 0) {
        let sortOrder = 1;
        for (const file of galleryFiles) {
          const galleryUpload = await CloudinaryService.uploadImage(file.buffer, 'water_purifier/products/gallery');
          await ProductImage.create(
            {
              product_id: product.id,
              image_url: galleryUpload.secure_url,
              cloudinary_public_id: galleryUpload.public_id,
              sort_order: sortOrder++
            },
            { transaction: t }
          );
        }
      }

      // 4. Process product attributes (specifications)
      let parsedAttributes = data.attributes;
      if (typeof parsedAttributes === 'string') {
        try {
          parsedAttributes = JSON.parse(parsedAttributes);
        } catch {
          parsedAttributes = [];
        }
      }

      if (Array.isArray(parsedAttributes) && parsedAttributes.length > 0) {
        for (const attr of parsedAttributes) {
          if (attr.name && attr.value) {
            await ProductAttribute.create(
              {
                product_id: product.id,
                attribute_name: attr.name,
                attribute_value: String(attr.value)
              },
              { transaction: t }
            );
          }
        }
      }

      const created = await Product.findByPk(product.id, {
        include: [
          { model: Category, as: 'category' },
          { model: Brand, as: 'brand' },
          { model: ProductImage, as: 'images' },
          { model: ProductAttribute, as: 'attributes' }
        ],
        transaction: t
      });

      return created;
    });

    // Realtime Firestore Sync
    if (result) {
      FirestoreRealtimeService.syncInventory(result.id, {
        sku: result.sku,
        name: result.name,
        stockQuantity: result.stock_quantity,
        status: result.status,
        dealerPrice: result.dealer_price,
        retailPrice: result.retail_price
      });
      FirestoreRealtimeService.logAdminActivity({
        action: 'PRODUCT_CREATED',
        entityType: 'PRODUCT',
        entityId: result.id,
        details: `Product "${result.name}" (SKU: ${result.sku}) added to catalog.`
      });
    }

    return result;
  }

  /**
   * Update existing product (Admin).
   */
  static async updateProduct(id, data, primaryFile) {
    const result = await sequelize.transaction(async (t) => {
      const product = await Product.findByPk(id, { transaction: t });
      if (!product) throw new Error(`Product with ID ${id} not found.`);

      if (primaryFile && primaryFile.buffer) {
        // Upload new image
        const uploadResult = await CloudinaryService.uploadImage(primaryFile.buffer, 'water_purifier/products');
        product.image_url = uploadResult.secure_url;
        product.cloudinary_public_id = uploadResult.public_id;
      } else if (data.image_url !== undefined) {
        product.image_url = data.image_url;
      }

      if (data.name) product.name = data.name;
      if (data.category_id) product.category_id = data.category_id;
      if (data.brand_id !== undefined) product.brand_id = data.brand_id || null;
      if (data.sku) product.sku = data.sku;
      if (data.description !== undefined) product.description = data.description;
      if (data.retail_price !== undefined) product.retail_price = parseFloat(data.retail_price);
      if (data.dealer_price !== undefined) product.dealer_price = parseFloat(data.dealer_price);
      if (data.stock_quantity !== undefined) product.stock_quantity = parseInt(data.stock_quantity, 10);
      if (data.status) product.status = data.status;
      if (data.product_type) product.product_type = data.product_type;

      await product.save({ transaction: t });

      // If attributes provided, update them
      if (data.attributes) {
        let parsedAttributes = data.attributes;
        if (typeof parsedAttributes === 'string') {
          try {
            parsedAttributes = JSON.parse(parsedAttributes);
          } catch {
            parsedAttributes = [];
          }
        }

        if (Array.isArray(parsedAttributes)) {
          await ProductAttribute.destroy({ where: { product_id: id }, transaction: t });
          for (const attr of parsedAttributes) {
            if (attr.name && attr.value) {
              await ProductAttribute.create(
                {
                  product_id: id,
                  attribute_name: attr.name,
                  attribute_value: String(attr.value)
                },
                { transaction: t }
              );
            }
          }
        }
      }

      return await Product.findByPk(id, {
        include: [
          { model: Category, as: 'category' },
          { model: Brand, as: 'brand' },
          { model: ProductImage, as: 'images' },
          { model: ProductAttribute, as: 'attributes' }
        ],
        transaction: t
      });
    });

    if (result) {
      FirestoreRealtimeService.syncInventory(result.id, {
        sku: result.sku,
        name: result.name,
        stockQuantity: result.stock_quantity,
        status: result.status,
        dealerPrice: result.dealer_price,
        retailPrice: result.retail_price
      });
      FirestoreRealtimeService.logAdminActivity({
        action: 'PRODUCT_UPDATED',
        entityType: 'PRODUCT',
        entityId: result.id,
        details: `Product "${result.name}" updated (Stock: ${result.stock_quantity}, Status: ${result.status}).`
      });
    }

    return result;
  }

  /**
   * Delete or deactivate product.
   */
  static async deleteProduct(id) {
    const product = await Product.findByPk(id);
    if (!product) throw new Error(`Product with ID ${id} not found.`);

    // Soft-deactivate to preserve historical order references
    product.status = 'INACTIVE';
    await product.save();

    FirestoreRealtimeService.syncInventory(product.id, {
      sku: product.sku,
      name: product.name,
      stockQuantity: product.stock_quantity,
      status: 'INACTIVE',
      dealerPrice: product.dealer_price,
      retailPrice: product.retail_price
    });
    FirestoreRealtimeService.logAdminActivity({
      action: 'PRODUCT_DEACTIVATED',
      entityType: 'PRODUCT',
      entityId: product.id,
      details: `Product "${product.name}" set to INACTIVE.`
    });

    return { success: true, message: 'Product set to INACTIVE to preserve historical order data.' };
  }
}
