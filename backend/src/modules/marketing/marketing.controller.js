import { MarketingService } from './marketing.service.js';

export class MarketingController {
  /**
   * GET /api/admin/marketing/next-product
   * Used by n8n or automation scheduler to fetch the next product in rotation.
   */
  static async getNextProduct(req, res, next) {
    try {
      const product = await MarketingService.getNextProductForPromotion();
      return res.status(200).json({
        success: true,
        data: product
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/admin/marketing/record-published
   * Used by n8n callback node to log published results.
   */
  static async recordPublished(req, res, next) {
    try {
      const {
        product_id,
        caption,
        hashtags,
        image_url,
        cloudinary_public_id,
        platform_post_id,
        status,
        error_message
      } = req.body;

      if (!product_id || !image_url || !caption) {
        return res.status(400).json({
          success: false,
          message: 'product_id, image_url, and caption are required fields.'
        });
      }

      const post = await MarketingService.recordPublishedPost({
        productId: product_id,
        caption,
        hashtags,
        imageUrl: image_url,
        cloudinaryPublicId: cloudinary_public_id,
        platformPostId: platform_post_id,
        status: status || 'PUBLISHED',
        errorMessage: error_message
      });

      return res.status(201).json({
        success: true,
        message: 'Marketing post recorded successfully.',
        data: post
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/admin/marketing/posts
   * Lists historical published posts for Admin Web Dashboard.
   */
  static async listPosts(req, res, next) {
    try {
      const data = await MarketingService.listMarketingPosts(req.query);
      return res.status(200).json({
        success: true,
        data: data.posts,
        pagination: data.pagination
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/admin/marketing/trigger
   * Manually triggers the autonomous daily pipeline from Admin UI.
   */
  static async triggerManual(req, res, next) {
    try {
      const result = await MarketingService.triggerAutomationCycle();
      return res.status(200).json({
        success: true,
        message: 'Autonomous marketing cycle completed and published to Instagram.',
        data: result
      });
    } catch (err) {
      next(err);
    }
  }
}
