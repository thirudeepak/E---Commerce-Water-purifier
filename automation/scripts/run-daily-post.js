#!/usr/bin/env node
/**
 * Standalone Automation Runner: Daily Instagram Promotional Post
 * Can be run manually or triggered via crontab:
 *   0 10 * * * /usr/bin/node /path/to/automation/scripts/run-daily-post.js
 */

import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load backend environment variables
dotenv.config({ path: path.resolve(__dirname, '../../backend/.env') });

async function run() {
  console.log('====================================================');
  console.log(' AquaPure AI Marketing Automation - Daily Instagram');
  console.log(' Timestamp:', new Date().toISOString());
  console.log('====================================================');

  try {
    const { MarketingService } = await import('../../backend/src/modules/marketing/marketing.service.js');
    const result = await MarketingService.triggerAutomationCycle();

    console.log('\n[SUCCESS] Daily promotional post executed successfully!');
    console.log('Product:', result.product.name, `(${result.product.sku})`);
    console.log('Platform:', 'Instagram Business');
    console.log('Post ID:', result.meta.instagram_post_id);
    console.log('Caption Preview:\n' + result.post.caption.slice(0, 160) + '...\n');
    process.exit(0);
  } catch (error) {
    console.error('\n[ERROR] Marketing automation execution failed:', error.message);
    if (error.stack) console.error(error.stack);
    process.exit(1);
  }
}

run();
