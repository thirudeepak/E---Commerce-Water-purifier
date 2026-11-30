import { CategoryService } from './category.service.js';

export class CategoryController {
  static async list(req, res, next) {
    try {
      const categories = await CategoryService.getAllCategories(req.query);
      return res.status(200).json({
        success: true,
        message: 'Categories fetched successfully',
        data: categories
      });
    } catch (error) {
      next(error);
    }
  }

  static async getOne(req, res, next) {
    try {
      const category = await CategoryService.getCategoryByIdOrSlug(req.params.id);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }
      return res.status(200).json({
        success: true,
        message: 'Category fetched successfully',
        data: category
      });
    } catch (error) {
      next(error);
    }
  }

  static async create(req, res, next) {
    try {
      const fileBuffer = req.file ? req.file.buffer : null;
      const category = await CategoryService.createCategory(req.body, fileBuffer);
      return res.status(201).json({
        success: true,
        message: 'Category created successfully',
        data: category
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(req, res, next) {
    try {
      const fileBuffer = req.file ? req.file.buffer : null;
      const category = await CategoryService.updateCategory(req.params.id, req.body, fileBuffer);
      return res.status(200).json({
        success: true,
        message: 'Category updated successfully',
        data: category
      });
    } catch (error) {
      next(error);
    }
  }

  static async remove(req, res, next) {
    try {
      const result = await CategoryService.deleteCategory(req.params.id);
      return res.status(200).json({
        success: true,
        message: result.message,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }
}
