import { cloudinary } from '../../config/cloudinary.js';
import { env } from '../../config/env.js';

export class CloudinaryService {
  /**
   * Uploads an image buffer or file path to Cloudinary into a structured folder.
   *
   * @param {Buffer|string} fileSource - Buffer from multer memoryStorage or file path
   * @param {string} folder - Folder name in Cloudinary (e.g., 'water_purifier/products')
   * @returns {Promise<{ secure_url: string, public_id: string }>}
   */
  static async uploadImage(fileSource, folder = 'water_purifier/products') {
    // Check if Cloudinary credentials are configured
    if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
      console.warn('[Cloudinary WARNING] Credentials missing. Returning mock upload result for local dev.');
      const mockId = `mock_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      return {
        secure_url: `https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80`,
        public_id: `water_purifier/mock/${mockId}`
      };
    }

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          transformation: [
            { quality: 'auto', fetch_format: 'auto' }
          ]
        },
        (error, result) => {
          if (error) {
            console.error('[Cloudinary Upload ERROR]:', error);
            return reject(new Error(`Cloudinary upload failed: ${error.message}`));
          }
          resolve({
            secure_url: result.secure_url,
            public_id: result.public_id
          });
        }
      );

      // Handle Buffer or Stream input
      if (Buffer.isBuffer(fileSource)) {
        uploadStream.end(fileSource);
      } else {
        // If string / stream
        cloudinary.uploader.upload(fileSource, { folder })
          .then((res) => resolve({ secure_url: res.secure_url, public_id: res.public_id }))
          .catch(reject);
      }
    });
  }

  /**
   * Deletes an asset from Cloudinary by its public ID.
   *
   * @param {string} publicId
   * @returns {Promise<any>}
   */
  static async deleteImage(publicId) {
    if (!publicId || publicId.startsWith('water_purifier/mock/')) {
      return { result: 'ok' };
    }

    if (!env.CLOUDINARY_CLOUD_NAME) {
      return { result: 'ok' };
    }

    try {
      return await cloudinary.uploader.destroy(publicId);
    } catch (error) {
      console.error(`[Cloudinary Delete ERROR for ${publicId}]:`, error.message);
      throw error;
    }
  }

  /**
   * Generates an optimized thumbnail URL.
   *
   * @param {string} publicId
   * @param {number} width
   * @param {number} height
   */
  static getThumbnailUrl(publicId, width = 300, height = 300) {
    if (!publicId) return null;
    return cloudinary.url(publicId, {
      width,
      height,
      crop: 'fill',
      gravity: 'auto',
      quality: 'auto',
      fetch_format: 'auto'
    });
  }
}
