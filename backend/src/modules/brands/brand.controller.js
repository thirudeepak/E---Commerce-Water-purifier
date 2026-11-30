import { BrandService } from './brand.service.js';

export class BrandController {
  static async list(req, res, next) {
    try {
      const brands = await BrandService.getAllBrands(req.query);
      return res.status(200).json({
        success: true,
        message: 'Brands fetched successfully',
        data: brands
      });
    } catch (error) {
      next(error);
    }
  }

  static async getOne(req, res, next) {
    try {
      const brand = await BrandService.getBrandById(req.params.id);
      if (!brand) return res.status(404).json({ success: false, message: 'Brand not found' });
      return res.status(200).json({ success: true, message: 'Brand fetched successfully', data: brand });
    } catch (error) {
      next(error);
    }
  }

  static async create(req, res, next) {
    try {
      const fileBuffer = req.file ? req.file.buffer : null;
      const brand = await BrandService.createBrand(req.body, fileBuffer);
      return res.status(201).json({ success: true, message: 'Brand created successfully', data: brand });
    } catch (error) {
      next(error);
    }
  }

  static async update(req, res, next) {
    try {
      const fileBuffer = req.file ? req.file.buffer : null;
      const brand = await BrandService.updateBrand(req.params.id, req.body, fileBuffer);
      return res.status(200).json({ success: true, message: 'Brand updated successfully', data: brand });
    } catch (error) {
      next(error);
    }
  }

  static async remove(req, res, next) {
    try {
      const result = await BrandService.deleteBrand(req.params.id);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}
