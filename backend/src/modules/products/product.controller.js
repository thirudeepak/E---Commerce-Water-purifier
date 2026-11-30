import { ProductService } from './product.service.js';

export class ProductController {
  static async list(req, res, next) {
    try {
      const result = await ProductService.listProducts(req.query, req.user);
      return res.status(200).json({
        success: true,
        message: 'Products fetched successfully',
        data: result.products,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }

  static async getOne(req, res, next) {
    try {
      const product = await ProductService.getProductByIdOrSlug(req.params.id, req.user);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }
      return res.status(200).json({
        success: true,
        message: 'Product fetched successfully',
        data: product
      });
    } catch (error) {
      next(error);
    }
  }

  static async create(req, res, next) {
    try {
      const primaryFile = req.file;
      const galleryFiles = req.files || [];
      const product = await ProductService.createProduct(req.body, primaryFile, galleryFiles);
      return res.status(201).json({
        success: true,
        message: 'Product created successfully',
        data: product
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(req, res, next) {
    try {
      const primaryFile = req.file;
      const product = await ProductService.updateProduct(req.params.id, req.body, primaryFile);
      return res.status(200).json({
        success: true,
        message: 'Product updated successfully',
        data: product
      });
    } catch (error) {
      next(error);
    }
  }

  static async remove(req, res, next) {
    try {
      const result = await ProductService.deleteProduct(req.params.id);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}
