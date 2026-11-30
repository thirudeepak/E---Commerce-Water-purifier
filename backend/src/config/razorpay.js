import Razorpay from 'razorpay';
import { env } from './env.js';

let razorpayInstance = null;
let isMockRazorpay = false;

if (env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET && !env.RAZORPAY_KEY_ID.includes('placeholder')) {
  try {
    razorpayInstance = new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: env.RAZORPAY_KEY_SECRET
    });
    console.log('[Razorpay] Initialized in Test Mode successfully.');
  } catch (err) {
    console.warn('[Razorpay Init Warning]:', err.message);
  }
} else {
  console.warn('[Razorpay WARNING] Test credentials missing or placeholder. Running in DEV TEST FALLBACK mode.');
  isMockRazorpay = true;
}

export { razorpayInstance, isMockRazorpay };
