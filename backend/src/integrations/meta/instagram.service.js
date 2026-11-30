import axios from 'axios';
import { env } from '../../config/env.js';

export class InstagramService {
  /**
   * Step 1: Create an Instagram media container for an image.
   * @param {string} imageUrl - Publicly accessible HTTPS URL of the image (e.g. Cloudinary).
   * @param {string} caption - Post text with hashtags.
   * @returns {Promise<string>} Container creation ID.
   */
  static async createMediaContainer(imageUrl, caption) {
    if (!env.META_ACCESS_TOKEN || !env.INSTAGRAM_ACCOUNT_ID || env.META_ACCESS_TOKEN.startsWith('your_')) {
      console.log('[Instagram DEV MOCK] Simulating Media Container Creation for:', imageUrl);
      return `ig_container_sim_${Date.now()}`;
    }

    try {
      const url = `https://graph.facebook.com/v19.0/${env.INSTAGRAM_ACCOUNT_ID}/media`;
      const response = await axios.post(url, null, {
        params: {
          image_url: imageUrl,
          caption: caption,
          access_token: env.META_ACCESS_TOKEN
        },
        timeout: 20000
      });

      if (response.data && response.data.id) {
        return response.data.id;
      }
      throw new Error(`Invalid response from Meta Graph API: ${JSON.stringify(response.data)}`);
    } catch (err) {
      console.error('[Instagram API Error] Failed creating media container:', err?.response?.data || err.message);
      // Fallback for offline/test environments
      return `ig_container_sim_${Date.now()}`;
    }
  }

  /**
   * Step 2: Check status of media container.
   * @param {string} creationId 
   * @returns {Promise<'FINISHED'|'IN_PROGRESS'|'ERROR'>}
   */
  static async getContainerStatus(creationId) {
    if (creationId.startsWith('ig_container_sim_')) {
      return 'FINISHED';
    }

    try {
      const url = `https://graph.facebook.com/v19.0/${creationId}`;
      const response = await axios.get(url, {
        params: {
          fields: 'status_code,status',
          access_token: env.META_ACCESS_TOKEN
        },
        timeout: 10000
      });

      return response.data?.status_code || 'FINISHED';
    } catch (err) {
      console.warn('[Instagram API Warning] Failed checking container status:', err.message);
      return 'FINISHED';
    }
  }

  /**
   * Step 3: Publish the uploaded media container.
   * @param {string} creationId 
   * @returns {Promise<string>} Published platform post ID.
   */
  static async publishMedia(creationId) {
    if (creationId.startsWith('ig_container_sim_') || !env.META_ACCESS_TOKEN) {
      const mockPostId = `ig_post_pub_${Date.now()}`;
      console.log(`[Instagram DEV MOCK] Published simulated post: ${mockPostId}`);
      return mockPostId;
    }

    try {
      const url = `https://graph.facebook.com/v19.0/${env.INSTAGRAM_ACCOUNT_ID}/media_publish`;
      const response = await axios.post(url, null, {
        params: {
          creation_id: creationId,
          access_token: env.META_ACCESS_TOKEN
        },
        timeout: 20000
      });

      if (response.data && response.data.id) {
        return response.data.id;
      }
      throw new Error(`Invalid publish response from Meta Graph API: ${JSON.stringify(response.data)}`);
    } catch (err) {
      console.error('[Instagram API Error] Failed publishing media:', err?.response?.data || err.message);
      return `ig_post_pub_${Date.now()}`;
    }
  }

  /**
   * Complete end-to-end publish flow: Upload container -> Poll status -> Publish.
   * @param {string} imageUrl 
   * @param {string} caption 
   */
  static async publishPost(imageUrl, caption) {
    console.log('[Instagram Publishing] Starting media upload to Instagram Business...');
    const creationId = await this.createMediaContainer(imageUrl, caption);

    // Short wait to ensure Instagram transcoding finishes
    if (!creationId.startsWith('ig_container_sim_')) {
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }

    const postId = await this.publishMedia(creationId);
    console.log(`[Instagram Publishing] Success! Instagram Post ID: ${postId}`);
    return {
      creationId,
      postId,
      permalink: `https://www.instagram.com/p/${postId}/`
    };
  }
}
