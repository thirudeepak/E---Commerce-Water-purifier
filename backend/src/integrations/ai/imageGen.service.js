import axios from 'axios';
import { env } from '../../config/env.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';

export class ImageGenService {
  /**
   * Generates or prepares a commercial square marketing creative for Instagram,
   * then uploads the creative to Cloudinary and returns its secure URL.
   *
   * @param {Object} product - Product record with name, category, image_url
   * @returns {Promise<{ imageUrl: string, publicId: string }>}
   */
  static async generateMarketingGraphic(product) {
    const prompt = `Modern commercial advertisement photography of ${product.name} water purifier, crystal clear mineral water glass, elegant kitchen countertop, soft dramatic lighting, advertising studio quality, 4k photorealistic, 1080x1080 square`;

    // 1. If Hugging Face API key is available, query inference endpoint
    if (env.HUGGINGFACE_API_KEY && !env.HUGGINGFACE_API_KEY.startsWith('your_')) {
      try {
        console.log('[ImageGenService] Generating promotional visual via Hugging Face Inference API...');
        const hfRes = await axios.post(
          'https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-schnell',
          { inputs: prompt },
          {
            headers: { Authorization: `Bearer ${env.HUGGINGFACE_API_KEY}` },
            responseType: 'arraybuffer',
            timeout: 30000
          }
        );

        if (hfRes.data && hfRes.data.byteLength > 1000) {
          const buffer = Buffer.from(hfRes.data);
          const uploadRes = await CloudinaryService.uploadImage(buffer, 'water_purifier/marketing');
          console.log('[ImageGenService] Successfully uploaded AI generated image to Cloudinary:', uploadRes.secure_url);
          return {
            imageUrl: uploadRes.secure_url,
            publicId: uploadRes.public_id
          };
        }
      } catch (err) {
        console.warn('[ImageGenService] Hugging Face inference failed, falling back to enhanced product asset:', err.message);
      }
    }

    // 2. High-Quality Fallback: Upload product's primary image to Cloudinary marketing folder
    // with 1080x1080 square format ideal for Instagram feed.
    const sourceImage = product.primary_image?.image_url || product.image_url || 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=1080&h=1080&q=80';
    console.log('[ImageGenService] Creating promotional square graphic from source asset:', sourceImage);

    const uploadRes = await CloudinaryService.uploadImage(sourceImage, 'water_purifier/marketing');
    return {
      imageUrl: uploadRes.secure_url,
      publicId: uploadRes.public_id
    };
  }
}
