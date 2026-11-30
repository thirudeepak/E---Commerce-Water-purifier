import { Brand, Product, sequelize } from '../../models/index.js';
import { CloudinaryService } from '../../integrations/cloudinary/cloudinary.service.js';

export class BrandService {
  static async getAllBrands(query = {}) {
    const where = {};
    if (query.status) {
      where.status = query.status;
    } else if (!query.all) {
      where.status = 'ACTIVE';
    }

    const brands = await Brand.findAll({
      where,
      attributes: {
        include: [
          [
            sequelize.literal(`(
              SELECT COUNT(*)
              FROM products AS p
              WHERE p.brand_id = Brand.id AND p.status != 'INACTIVE'
            )`),
            'product_count'
          ]
        ]
      },
      order: [['name', 'ASC']]
    });

    return brands;
  }

  static async getBrandById(id) {
    return await Brand.findByPk(id, {
      include: [{ model: Product, as: 'products', where: { status: 'ACTIVE' }, required: false, limit: 10 }]
    });
  }

  static async createBrand(data, fileBuffer) {
    let logoUrl = data.logo_url || null;

    if (fileBuffer) {
      const uploadResult = await CloudinaryService.uploadImage(fileBuffer, 'water_purifier/brands');
      logoUrl = uploadResult.secure_url;
    }

    return await Brand.create({
      name: data.name,
      description: data.description || null,
      logo_url: logoUrl,
      status: data.status || 'ACTIVE'
    });
  }

  static async updateBrand(id, data, fileBuffer) {
    const brand = await Brand.findByPk(id);
    if (!brand) throw new Error(`Brand with ID ${id} not found.`);

    if (fileBuffer) {
      const uploadResult = await CloudinaryService.uploadImage(fileBuffer, 'water_purifier/brands');
      brand.logo_url = uploadResult.secure_url;
    } else if (data.logo_url !== undefined) {
      brand.logo_url = data.logo_url;
    }

    if (data.name) brand.name = data.name;
    if (data.description !== undefined) brand.description = data.description;
    if (data.status) brand.status = data.status;

    await brand.save();
    return brand;
  }

  static async deleteBrand(id) {
    const brand = await Brand.findByPk(id);
    if (!brand) throw new Error(`Brand with ID ${id} not found.`);

    const associatedCount = await Product.count({ where: { brand_id: id } });
    if (associatedCount > 0) {
      brand.status = 'INACTIVE';
      await brand.save();
      return {
        success: true,
        message: `Brand "${brand.name}" has ${associatedCount} linked products. Status marked as INACTIVE to protect product references.`
      };
    }

    await brand.destroy();
    return { success: true, message: `Brand "${brand.name}" deleted successfully.` };
  }
}
