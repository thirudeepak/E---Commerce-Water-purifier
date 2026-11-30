import { Category, Product, sequelize } from '../../models/index.js';
import { CloudinaryService } from '../../integrations/cloudinary/cloudinary.service.js';

export class CategoryService {
  /**
   * List all categories with product counts.
   */
  static async getAllCategories(query = {}) {
    const where = {};
    if (query.status) {
      where.status = query.status;
    } else if (!query.all) {
      where.status = 'ACTIVE';
    }

    const categories = await Category.findAll({
      where,
      attributes: {
        include: [
          [
            sequelize.literal(`(
              SELECT COUNT(*)
              FROM products AS p
              WHERE p.category_id = Category.id AND p.status != 'INACTIVE'
            )`),
            'product_count'
          ]
        ]
      },
      order: [['name', 'ASC']]
    });

    return categories;
  }

  /**
   * Get single category by ID or slug.
   */
  static async getCategoryByIdOrSlug(identifier) {
    const isNumeric = /^\d+$/.test(identifier);
    const where = isNumeric ? { id: identifier } : { slug: identifier };

    const category = await Category.findOne({
      where,
      include: [
        {
          model: Product,
          as: 'products',
          where: { status: 'ACTIVE' },
          required: false,
          limit: 10
        }
      ]
    });

    return category;
  }

  /**
   * Create a new category with optional image upload.
   */
  static async createCategory(data, fileBuffer) {
    let imageUrl = data.image_url || null;

    if (fileBuffer) {
      const uploadResult = await CloudinaryService.uploadImage(fileBuffer, 'water_purifier/categories');
      imageUrl = uploadResult.secure_url;
    }

    const slug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const category = await Category.create({
      name: data.name,
      slug,
      description: data.description || null,
      image_url: imageUrl,
      status: data.status || 'ACTIVE'
    });

    return category;
  }

  /**
   * Update category by ID.
   */
  static async updateCategory(id, data, fileBuffer) {
    const category = await Category.findByPk(id);
    if (!category) {
      throw new Error(`Category with ID ${id} not found.`);
    }

    if (fileBuffer) {
      const uploadResult = await CloudinaryService.uploadImage(fileBuffer, 'water_purifier/categories');
      category.image_url = uploadResult.secure_url;
    } else if (data.image_url !== undefined) {
      category.image_url = data.image_url;
    }

    if (data.name) {
      category.name = data.name;
      if (!data.slug) {
        category.slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      }
    }

    if (data.slug) category.slug = data.slug;
    if (data.description !== undefined) category.description = data.description;
    if (data.status) category.status = data.status;

    await category.save();
    return category;
  }

  /**
   * Delete or deactivate category.
   */
  static async deleteCategory(id) {
    const category = await Category.findByPk(id);
    if (!category) {
      throw new Error(`Category with ID ${id} not found.`);
    }

    // Check if products exist in category
    const productCount = await Product.count({ where: { category_id: id } });
    if (productCount > 0) {
      // Soft-deactivate if products exist
      category.status = 'INACTIVE';
      await category.save();
      return { action: 'deactivated', message: `Category deactivated because it contains ${productCount} products.` };
    }

    await category.destroy();
    return { action: 'deleted', message: 'Category deleted successfully.' };
  }
}
