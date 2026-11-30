import { sequelize, Product, Brand, Category, ProductImage, ProductAttribute, MarketingPost } from '../../models/index.js';
import { CopywriterService } from '../../integrations/ai/copywriter.service.js';
import { ImageGenService } from '../../integrations/ai/imageGen.service.js';
import { InstagramService } from '../../integrations/meta/instagram.service.js';

export class MarketingService {
  /**
   * Retrieves the next eligible product for daily AI marketing.
   * Rotates through active products by choosing those with the fewest or oldest marketing posts.
   */
  static async getNextProductForPromotion() {
    // Subquery or left join to find product with fewest marketing posts
    const products = await Product.findAll({
      where: { status: 'ACTIVE' },
      include: [
        { model: Brand, as: 'brand', attributes: ['id', 'name'] },
        { model: Category, as: 'category', attributes: ['id', 'name'] },
        { model: ProductImage, as: 'images', attributes: ['id', 'image_url', 'is_primary'] },
        { model: ProductAttribute, as: 'attributes', attributes: ['name', 'value'] },
        { model: MarketingPost, as: 'marketing_posts', attributes: ['id', 'published_at', 'status'] }
      ]
    });

    if (!products || products.length === 0) {
      throw new Error('No active products available in catalog for marketing promotion.');
    }

    // Sort by count of published marketing posts ASC, then by random/id
    products.sort((a, b) => {
      const countA = (a.marketing_posts || []).filter((p) => p.status === 'PUBLISHED').length;
      const countB = (b.marketing_posts || []).filter((p) => p.status === 'PUBLISHED').length;
      if (countA !== countB) return countA - countB;
      return a.id - b.id;
    });

    const selected = products[0];
    const primaryImg = (selected.images || []).find((i) => i.is_primary) || selected.images?.[0];

    return {
      id: selected.id,
      name: selected.name,
      sku: selected.sku,
      brand: selected.brand?.name || 'AquaPure',
      category: selected.category?.name || 'Water Purifier',
      retail_price: selected.retail_price,
      description: selected.description,
      image_url: primaryImg?.image_url || 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=1080&h=1080&q=80',
      attributes: (selected.attributes || []).map((attr) => ({ name: attr.name, value: attr.value })),
      published_promotions_count: (selected.marketing_posts || []).length
    };
  }

  /**
   * Records a successfully published or failed post in MySQL.
   */
  static async recordPublishedPost({
    productId,
    caption,
    hashtags,
    imageUrl,
    cloudinaryPublicId,
    platformPostId,
    status = 'PUBLISHED',
    errorMessage = null
  }) {
    const post = await MarketingPost.create({
      product_id: productId,
      caption,
      hashtags,
      image_url: imageUrl,
      cloudinary_public_id: cloudinaryPublicId,
      platform_post_id: platformPostId,
      status,
      published_at: status === 'PUBLISHED' ? new Date() : null,
      error_message: errorMessage
    });

    return await MarketingPost.findByPk(post.id, {
      include: [
        {
          model: Product,
          as: 'product',
          include: [
            { model: Brand, as: 'brand', attributes: ['id', 'name'] },
            { model: Category, as: 'category', attributes: ['id', 'name'] }
          ]
        }
      ]
    });
  }

  /**
   * Retrieves paginated list of marketing posts for Admin dashboard.
   */
  static async listMarketingPosts(query = {}) {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
    const offset = (page - 1) * limit;

    const where = {};
    if (query.status && query.status !== 'ALL') {
      where.status = query.status;
    }

    const { count, rows } = await MarketingPost.findAndCountAll({
      where,
      limit,
      offset,
      order: [['created_at', 'DESC']],
      include: [
        {
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'sku', 'retail_price'],
          include: [
            { model: Brand, as: 'brand', attributes: ['id', 'name'] },
            { model: Category, as: 'category', attributes: ['id', 'name'] }
          ]
        }
      ]
    });

    return {
      posts: rows,
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit)
      }
    };
  }

  /**
   * Orchestrates the complete automated marketing pipeline in one cycle.
   * Can be invoked via n8n webhook, cron, or Admin Dashboard manual trigger.
   */
  static async triggerAutomationCycle() {
    console.log('[Marketing Automation] Starting autonomous daily marketing cycle...');

    // 1. Select Next Rotational Product
    const product = await this.getNextProductForPromotion();
    console.log(`[Marketing Automation] Selected product for today: "${product.name}" (ID: ${product.id}, SKU: ${product.sku})`);

    // 2. Generate AI Copywriting & Hashtags
    console.log('[Marketing Automation] Generating AI caption & hashtags...');
    const copy = await CopywriterService.generatePostCopy(product);

    // 3. Generate & Upload Promotional Visual to Cloudinary
    console.log('[Marketing Automation] Generating commercial graphic & uploading to Cloudinary CDN...');
    const media = await ImageGenService.generateMarketingGraphic(product);

    // 4. Publish to Meta Instagram Graph API
    const fullCaption = `${copy.caption}\n\n${copy.hashtags}`;
    console.log('[Marketing Automation] Publishing container to Instagram Business Profile...');
    const publishRes = await InstagramService.publishPost(media.imageUrl, fullCaption);

    // 5. Record Result in MySQL
    console.log('[Marketing Automation] Recording published post in MySQL...');
    const savedRecord = await this.recordPublishedPost({
      productId: product.id,
      caption: copy.caption,
      hashtags: copy.hashtags,
      imageUrl: media.imageUrl,
      cloudinaryPublicId: media.publicId,
      platformPostId: publishRes.postId,
      status: 'PUBLISHED'
    });

    console.log(`[Marketing Automation] Cycle completed successfully! Record ID: ${savedRecord.id}`);

    return {
      success: true,
      product: {
        id: product.id,
        name: product.name,
        brand: product.brand,
        sku: product.sku
      },
      post: savedRecord,
      meta: {
        container_id: publishRes.creationId,
        instagram_post_id: publishRes.postId,
        permalink: publishRes.permalink
      }
    };
  }
}
