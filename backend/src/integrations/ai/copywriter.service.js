import axios from 'axios';
import { env } from '../../config/env.js';

export class CopywriterService {
  /**
   * Generates high-converting Instagram caption & hashtags for a water purifier product.
   * @param {Object} product - Product details (name, brand, category, description, retail_price, attributes)
   * @returns {Promise<{ caption: string, hashtags: string }>}
   */
  static async generatePostCopy(product) {
    const brandName = product.brand?.name || 'AquaPure';
    const catName = product.category?.name || 'Water Purifier';
    const priceFormatted = `₹${parseFloat(String(product.retail_price || 0)).toLocaleString('en-IN')}`;

    // 1. Try Gemini API if key is present
    if (env.GEMINI_API_KEY && !env.GEMINI_API_KEY.startsWith('your_')) {
      try {
        const geminiRes = await this.generateViaGemini(product, brandName, catName, priceFormatted);
        if (geminiRes) return geminiRes;
      } catch (err) {
        console.warn('[CopywriterService] Gemini API call failed, trying Groq/Fallback:', err.message);
      }
    }

    // 2. Try Groq API if key is present
    if (env.GROQ_API_KEY && !env.GROQ_API_KEY.startsWith('your_')) {
      try {
        const groqRes = await this.generateViaGroq(product, brandName, catName, priceFormatted);
        if (groqRes) return groqRes;
      } catch (err) {
        console.warn('[CopywriterService] Groq API call failed, using intelligent template:', err.message);
      }
    }

    // 3. High-Converting Smart Template Generator (Deterministic, realistic, production copy)
    return this.generateFromEngine(product, brandName, catName, priceFormatted);
  }

  /**
   * Gemini 1.5 Flash generation
   */
  static async generateViaGemini(product, brandName, catName, priceFormatted) {
    const prompt = `You are a social media marketing copywriter for AquaPure Water Purifiers.
Write an engaging, high-conversion Instagram caption for this product:
Product: ${product.name}
Brand: ${brandName}
Category: ${catName}
Retail Price: ${priceFormatted}
Description: ${product.description || 'Advanced multi-stage RO water purification system'}

Instructions:
1. Hook the reader with a catchy opening line about pure drinking water, health, or technology.
2. Highlight 3 key features (using bullet emojis).
3. Mention the special offer price of ${priceFormatted} with Free Installation & TDS Test.
4. Add a strong Call to Action (CTA) telling users to "Tap the link in bio or download the AquaPure App to order today!".
5. Provide 8-12 relevant hashtags at the bottom.
Return raw JSON format: { "caption": "full caption string with emojis and line breaks", "hashtags": "#WaterPurifier #ROFilter ..." }`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${env.GEMINI_API_KEY}`;
    const res = await axios.post(url, {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' }
    }, { timeout: 15000 });

    const rawText = res.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (rawText) {
      const parsed = JSON.parse(rawText);
      return {
        caption: parsed.caption,
        hashtags: parsed.hashtags || '#WaterPurifier #AquaPure #PureWater #ROPurifier'
      };
    }
    return null;
  }

  /**
   * Groq LLM generation
   */
  static async generateViaGroq(product, brandName, catName, priceFormatted) {
    const prompt = `Write an engaging Instagram caption for ${product.name} (${brandName}) priced at ${priceFormatted}. Return JSON with "caption" and "hashtags".`;
    const res = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: 'You are an Instagram e-commerce marketing specialist. Output valid JSON with keys "caption" and "hashtags".' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' }
    }, {
      headers: { Authorization: `Bearer ${env.GROQ_API_KEY}` },
      timeout: 15000
    });

    const parsed = JSON.parse(res.data.choices[0].message.content);
    return {
      caption: parsed.caption,
      hashtags: parsed.hashtags || '#WaterPurifier #AquaPure #HealthFirst'
    };
  }

  /**
   * Smart rule-based dynamic copywriting engine
   */
  static generateFromEngine(product, brandName, catName, priceFormatted) {
    const hooks = [
      `💧 Elevate your family's health with pure, mineral-rich hydration! Meet the all-new ${product.name} from ${brandName}.`,
      `✨ Say goodbye to tap impurities and hello to pristine, crystal-clear drinking water with the ${product.name}!`,
      `🚰 Pure water isn't a luxury—it's health for your loved ones. Upgrade your kitchen today with ${product.name}.`
    ];

    const hook = hooks[Math.floor(Math.random() * hooks.length)];

    const caption = `${hook}

🌟 Why Choose ${product.name}?
✅ Multi-Stage Filtration with High-Rejection RO Membrane
✅ Active Copper & Alkaline Mineral Infusion for Balanced pH
✅ Real-time TDS Monitoring & Smart Filter Replacement Alerts
✅ 100% Food-Grade Storage Tank with UV-LED Disinfection

💰 Special Promotional Offer: ${priceFormatted}
🎁 Includes Free Doorstep Installation + Complimentary TDS Water Quality Audit!

📲 Download the AquaPure App or tap the link in bio to order now with Cash on Delivery or Secure UPI/Card payment!`;

    const hashtags = `#WaterPurifier #AquaPure #${brandName.replace(/\s+/g, '')} #ROWater #DrinkingWater #HealthyLifestyle #CleanWaterForAll #KitchenEssentials #HomeAppliance #WaterFilter #PureHydration`;

    return { caption, hashtags };
  }
}
