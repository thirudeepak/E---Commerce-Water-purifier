import axios from 'axios';
import { env } from '../../config/env.js';

const FALLBACK_PRODUCT_IMAGE =
  'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=240&q=80';

function isPhoneLike(value) {
  return /^\+?[0-9\s\-()]{7,}$/.test(String(value || '').trim());
}

function formatInr(amount) {
  const num = parseFloat(amount || 0);
  if (Number.isNaN(num)) return '₹0.00';
  return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveItemImageUrl(item) {
  const direct = item?.image_url || item?.product?.image_url;
  if (direct && /^https?:\/\//i.test(String(direct))) {
    return String(direct);
  }
  const gallery = Array.isArray(item?.product?.images) ? item.product.images : [];
  if (gallery.length > 0) {
    const sorted = [...gallery].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    if (sorted[0]?.image_url && /^https?:\/\//i.test(String(sorted[0].image_url))) {
      return String(sorted[0].image_url);
    }
  }
  return FALLBACK_PRODUCT_IMAGE;
}

export class EmailService {
  /**
   * Resolves a human-friendly customer name (avoids greeting with raw phone number like "+91 9515359963"
   * when a real name exists on the shipping address or dealer profile).
   */
  static resolveCustomerName(user = {}, order = {}) {
    const addrName = order?.shipping_address?.full_name;
    const dealerOwner = user?.dealer_profile?.owner_name;
    const accountName = user?.name;

    if (accountName && !isPhoneLike(accountName)) return accountName.trim();
    if (addrName && !isPhoneLike(addrName)) return addrName.trim();
    if (dealerOwner && !isPhoneLike(dealerOwner)) return dealerOwner.trim();
    return addrName || accountName || 'Valued Customer';
  }

  /**
   * Builds aesthetic HTML rows (with product thumbnails) for all ordered items.
   */
  static buildOrderItemsHtml(items = []) {
    if (!Array.isArray(items) || items.length === 0) {
      return `
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
          <tr>
            <td style="padding:14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;font-size:13px;color:#475569;">
              Order items are available in your AquaPure account portal.
            </td>
          </tr>
        </table>`;
    }

    const rows = items
      .map((item, idx) => {
        const qty = item.quantity || 1;
        const unitStr = formatInr(item.unit_price);
        const lineTotalStr = formatInr(item.subtotal || Number(item.unit_price || 0) * qty);
        const imgUrl = escapeHtml(resolveItemImageUrl(item));
        const name = escapeHtml(item.product_name || item.product?.name || 'Water Purifier Item');
        const sku = escapeHtml(item.product_sku || 'N/A');
        const borderTop = idx > 0 ? 'border-top:1px solid #e2e8f0;' : '';

        return `
          <tr>
            <td style="padding:14px 12px;${borderTop}vertical-align:middle;width:76px;">
              <img src="${imgUrl}" alt="${name}" width="68" height="68"
                style="display:block;width:68px;height:68px;object-fit:cover;border-radius:10px;border:1px solid #cbd5e1;background:#f1f5f9;" />
            </td>
            <td style="padding:14px 10px;${borderTop}vertical-align:middle;">
              <div style="font-size:14px;font-weight:700;color:#0f172a;line-height:1.35;margin-bottom:4px;">${name}</div>
              <div style="font-size:11px;color:#64748b;margin-bottom:4px;">SKU: <span style="font-family:monospace;color:#334155;">${sku}</span></div>
              <div style="display:inline-block;background:#e0f2fe;color:#0369a1;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;">
                Qty: ${qty} &times; ${unitStr}
              </div>
            </td>
            <td style="padding:14px 12px;${borderTop}vertical-align:middle;text-align:right;white-space:nowrap;">
              <div style="font-size:15px;font-weight:800;color:#0f172a;">${lineTotalStr}</div>
            </td>
          </tr>`;
      })
      .join('');

    return `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0"
        style="border-collapse:separate;border-spacing:0;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
        ${rows}
      </table>`;
  }

  /**
   * Builds structured Order, Payment, Shipping Address data and aesthetic HTML receipt for EmailJS templates.
   */
  static buildOrderConfirmationData(order, user) {
    const customerName = this.resolveCustomerName(user, order);
    const items = Array.isArray(order.items) ? order.items : [];
    const firstProductImage = items.length > 0 ? resolveItemImageUrl(items[0]) : FALLBACK_PRODUCT_IMAGE;

    const itemsText =
      items.length > 0
        ? items
            .map((item, idx) => {
              const qty = item.quantity || 1;
              const unit = formatInr(item.unit_price);
              const lineTotal = formatInr(item.subtotal || Number(item.unit_price || 0) * qty);
              return `${idx + 1}. ${item.product_name} (SKU: ${item.product_sku || 'N/A'}) — ${qty} x ${unit} = ${lineTotal}`;
            })
            .join('\n')
        : 'Order items available in your AquaPure account portal.';

    const orderItemsHtml = this.buildOrderItemsHtml(items);

    const addr = order.shipping_address || {};
    const shippingName = addr.full_name || customerName;
    const shippingPhone = addr.phone || user?.phone || 'N/A';
    const shippingStreet = [addr.address_line_1, addr.address_line_2].filter(Boolean).join(', ') || 'Registered Address';
    const shippingCity = addr.city || '';
    const shippingState = addr.state || '';
    const shippingPincode = addr.pincode || '';
    const hasCoords = addr.latitude && addr.longitude && Number(addr.latitude) !== 0 && Number(addr.longitude) !== 0;
    const shippingCoordinates = hasCoords
      ? `${Number(addr.latitude).toFixed(5)}, ${Number(addr.longitude).toFixed(5)}`
      : 'Pinned at delivery';

    const addressLines = [
      shippingName,
      shippingStreet,
      [shippingCity, shippingState, shippingPincode ? `- ${shippingPincode}` : ''].filter(Boolean).join(', '),
      `Phone: ${shippingPhone}`
    ].filter(Boolean);
    const addressText = addressLines.join(', ');

    const paymentRow = order.payment_details || (Array.isArray(order.payments) ? order.payments[0] : null) || {};
    const paymentProvider =
      paymentRow.provider ||
      order.payment_provider ||
      (order.payment_status === 'PAID' ? 'RAZORPAY' : 'COD');
    const paymentMethod =
      paymentRow.method_label ||
      (paymentProvider === 'COD' ? 'Cash on Delivery (COD)' : 'Razorpay Online Payment');
    const paymentStatus = order.payment_status || paymentRow.status || 'PAID';
    const paymentId =
      order.razorpay_payment_id ||
      paymentRow.razorpay_payment_id ||
      (paymentProvider === 'COD' ? 'Pay at Doorstep (COD)' : 'Verified Online Payment');
    const razorpayOrderId =
      order.razorpay_order_id ||
      paymentRow.razorpay_order_id ||
      'N/A';
    const paymentDateRaw = paymentRow.paid_at || paymentRow.signature_verified_at || order.updated_at || new Date();
    const paymentDate = new Date(paymentDateRaw).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });

    const orderDate = order.created_at
      ? new Date(order.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
      : new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

    const subtotalStr = formatInr(order.subtotal ?? order.total_amount);
    const discountNum = parseFloat(order.discount_amount || 0);
    const discountStr = discountNum > 0 ? formatInr(discountNum) : '₹0.00';
    const deliveryNum = parseFloat(order.delivery_charge || 0);
    const deliveryStr = deliveryNum === 0 ? 'FREE' : formatInr(deliveryNum);
    const totalStr = formatInr(order.total_amount);
    const currency = paymentRow.currency || 'INR';

    const detailedMessage = [
      `Order Confirmation & Payment Receipt — AquaPure Water Purifier Systems`,
      ``,
      `ORDER DETAILS`,
      `• Order Number: #${order.order_number}`,
      `• Order Date: ${orderDate}`,
      `• Order Status: ${order.order_status || 'CONFIRMED'}`,
      `• Order Type: ${order.order_type || 'CUSTOMER'}`,
      ``,
      `ITEMS ORDERED`,
      itemsText,
      ``,
      `PRICE SUMMARY`,
      `• Subtotal: ${subtotalStr}`,
      ...(discountNum > 0 ? [`• Discount: -${discountStr}`] : []),
      `• Delivery Charge: ${deliveryStr}`,
      `• Total Amount: ${totalStr}`,
      ``,
      `PAYMENT DETAILS`,
      `• Payment Method: ${paymentMethod}`,
      `• Payment Status: ${paymentStatus}`,
      `• Payment Reference ID: ${paymentId}`,
      ...(razorpayOrderId !== 'N/A' ? [`• Gateway Order ID: ${razorpayOrderId}`] : []),
      `• Paid Amount: ${totalStr} (${currency})`,
      `• Payment Timestamp: ${paymentDate}`,
      ``,
      `DELIVERY ADDRESS`,
      `• Recipient Name: ${shippingName}`,
      `• Contact Phone: ${shippingPhone}`,
      `• Address: ${shippingStreet}`,
      `• City / State / Pincode: ${[shippingCity, shippingState, shippingPincode].filter(Boolean).join(', ')}`,
      ...(hasCoords ? [`• GPS Coordinates: ${shippingCoordinates}`] : []),
      ``,
      `Thank you for shopping with AquaPure Water Purifier Systems!`
    ].join('\n');

    const discountRowHtml =
      discountNum > 0
        ? `<tr>
             <td style="padding:4px 0;font-size:13px;color:#475569;">Discount</td>
             <td style="padding:4px 0;font-size:13px;font-weight:600;color:#15803d;text-align:right;">-${escapeHtml(discountStr)}</td>
           </tr>`
        : '';

    const emailHtml = `
      <div style="margin:0;padding:24px 12px;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0f172a;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 8px 24px rgba(15,23,42,0.06);">
          <tr>
            <td style="background:linear-gradient(135deg,#0c4a6e 0%,#0284c7 60%,#0ea5e9 100%);padding:26px 28px;color:#ffffff;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <div style="font-size:11px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:#bae6fd;margin-bottom:4px;">AquaPure Water Purifier Systems</div>
                    <h1 style="margin:0;font-size:22px;font-weight:800;letter-spacing:-0.3px;color:#ffffff;">Order Confirmed &amp; Receipt</h1>
                  </td>
                  <td style="text-align:right;vertical-align:middle;">
                    <span style="display:inline-block;background:rgba(255,255,255,0.18);border:1px solid rgba(255,255,255,0.35);color:#ffffff;font-size:11px;font-weight:800;padding:6px 12px;border-radius:999px;letter-spacing:0.5px;">
                      &#10003; ${escapeHtml(order.order_status || 'CONFIRMED')}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:26px 28px 18px;">
              <p style="margin:0 0 8px;font-size:16px;font-weight:700;color:#0f172a;">Hi ${escapeHtml(customerName)},</p>
              <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#475569;">
                Thank you for choosing <strong>AquaPure</strong>! Your payment has been verified and we are preparing your pure-water order for dispatch.
              </p>

              <!-- Order Meta Pills -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:22px;">
                <tr>
                  <td style="padding:14px 16px;width:34%;border-right:1px solid #e2e8f0;">
                    <div style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.6px;color:#64748b;">Order Number</div>
                    <div style="font-size:13px;font-weight:800;color:#0369a1;margin-top:3px;">#${escapeHtml(order.order_number)}</div>
                  </td>
                  <td style="padding:14px 16px;width:36%;border-right:1px solid #e2e8f0;">
                    <div style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.6px;color:#64748b;">Order Date</div>
                    <div style="font-size:13px;font-weight:700;color:#0f172a;margin-top:3px;">${escapeHtml(orderDate)}</div>
                  </td>
                  <td style="padding:14px 16px;width:30%;">
                    <div style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.6px;color:#64748b;">Total Paid</div>
                    <div style="font-size:14px;font-weight:800;color:#0f172a;margin-top:3px;">${escapeHtml(totalStr)}</div>
                  </td>
                </tr>
              </table>

              <!-- Ordered Products with Images -->
              <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.8px;color:#0284c7;margin-bottom:10px;">
                Ordered Items (${items.length})
              </div>
              ${orderItemsHtml}

              <!-- Price Breakdown -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 18px;">
                <tr>
                  <td style="padding:4px 0;font-size:13px;color:#475569;">Subtotal</td>
                  <td style="padding:4px 0;font-size:13px;font-weight:600;color:#0f172a;text-align:right;">${escapeHtml(subtotalStr)}</td>
                </tr>
                ${discountRowHtml}
                <tr>
                  <td style="padding:4px 0;font-size:13px;color:#475569;">Delivery Charges</td>
                  <td style="padding:4px 0;font-size:13px;font-weight:700;color:${deliveryNum === 0 ? '#15803d' : '#0f172a'};text-align:right;">${escapeHtml(deliveryStr)}</td>
                </tr>
                <tr>
                  <td colspan="2" style="padding:8px 0 4px;"><div style="border-top:1px solid #cbd5e1;"></div></td>
                </tr>
                <tr>
                  <td style="padding:4px 0;font-size:15px;font-weight:800;color:#0f172a;">Total Amount</td>
                  <td style="padding:4px 0;font-size:17px;font-weight:900;color:#0369a1;text-align:right;">${escapeHtml(totalStr)}</td>
                </tr>
              </table>

              <!-- Payment Details Card -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:18px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;">
                <tr>
                  <td style="padding:16px 18px;">
                    <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.8px;color:#15803d;margin-bottom:10px;">
                      &#128179; Payment Details
                    </div>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;color:#1e293b;">
                      <tr>
                        <td style="padding:3px 0;color:#475569;width:42%;">Payment Method</td>
                        <td style="padding:3px 0;font-weight:700;">${escapeHtml(paymentMethod)}</td>
                      </tr>
                      <tr>
                        <td style="padding:3px 0;color:#475569;">Payment Status</td>
                        <td style="padding:3px 0;"><span style="background:#dcfce7;color:#166534;font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;">${escapeHtml(paymentStatus)}</span></td>
                      </tr>
                      <tr>
                        <td style="padding:3px 0;color:#475569;">Payment Reference ID</td>
                        <td style="padding:3px 0;font-family:monospace;font-size:12px;font-weight:700;">${escapeHtml(paymentId)}</td>
                      </tr>
                      <tr>
                        <td style="padding:3px 0;color:#475569;">Gateway Order ID</td>
                        <td style="padding:3px 0;font-family:monospace;font-size:12px;">${escapeHtml(razorpayOrderId)}</td>
                      </tr>
                      <tr>
                        <td style="padding:3px 0;color:#475569;">Paid Amount</td>
                        <td style="padding:3px 0;font-weight:700;">${escapeHtml(totalStr)} (${escapeHtml(currency)})</td>
                      </tr>
                      <tr>
                        <td style="padding:3px 0;color:#475569;">Payment Timestamp</td>
                        <td style="padding:3px 0;">${escapeHtml(paymentDate)}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Delivery Address Card -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:16px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;">
                <tr>
                  <td style="padding:16px 18px;">
                    <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.8px;color:#0369a1;margin-bottom:8px;">
                      &#128205; Delivery Address
                    </div>
                    <div style="font-size:14px;font-weight:800;color:#0f172a;margin-bottom:4px;">${escapeHtml(shippingName)}</div>
                    <div style="font-size:13px;line-height:1.55;color:#334155;">
                      ${escapeHtml(shippingStreet)}<br />
                      ${escapeHtml([shippingCity, shippingState].filter(Boolean).join(', '))}${shippingPincode ? ` - <strong>${escapeHtml(shippingPincode)}</strong>` : ''}<br />
                      Phone: <strong>${escapeHtml(shippingPhone)}</strong>
                    </div>
                    ${
                      hasCoords
                        ? `<div style="margin-top:8px;display:inline-block;background:#e0f2fe;color:#0369a1;font-family:monospace;font-size:11px;font-weight:700;padding:3px 8px;border-radius:6px;">Pinned GPS: ${escapeHtml(shippingCoordinates)}</div>`
                        : ''
                    }
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:18px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;text-align:center;">
              <p style="margin:0 0 4px;font-size:12px;font-weight:700;color:#334155;">Need help with installation, TDS check, or delivery?</p>
              <p style="margin:0;font-size:11px;color:#64748b;">AquaPure Customer Care &bull; 1800-AQUAPURE &bull; support@waterpurifier.com</p>
            </td>
          </tr>
        </table>
      </div>`;

    return {
      customerName,
      detailedMessage,
      orderItemsHtml,
      emailHtml,
      template_params: {
        // Recipient & sender metadata
        company_name: 'AquaPure Water Purifier Systems',
        from_name: 'AquaPure Systems',
        customer_name: customerName,
        customer_phone: user?.phone || shippingPhone,

        // General / starter-template compatible fields
        title: detailedMessage,
        request: detailedMessage,
        comments: detailedMessage,
        notes: order.notes || detailedMessage,

        // Aesthetic HTML blocks (use triple braces {{{email_html}}} or {{{order_items_html}}} in EmailJS)
        email_html: emailHtml,
        html_message: emailHtml,
        order_items_html: orderItemsHtml,
        first_product_image: firstProductImage,
        product_image_url: firstProductImage,

        // Order details
        order_number: `#${order.order_number}`,
        order_id_raw: String(order.order_number),
        order_date: orderDate,
        order_status: order.order_status || 'CONFIRMED',
        order_type: order.order_type || 'CUSTOMER',
        item_count: String(items.length),
        order_items: itemsText,
        subtotal: subtotalStr,
        discount_amount: discountStr,
        delivery_charge: deliveryStr,
        total_amount: totalStr,

        // Payment details
        payment_provider: paymentProvider,
        payment_method: paymentMethod,
        payment_status: paymentStatus,
        payment_id: paymentId,
        razorpay_order_id: razorpayOrderId,
        payment_amount: totalStr,
        payment_currency: currency,
        payment_date: paymentDate,

        // Customer's own shipping address details
        shipping_name: shippingName,
        shipping_phone: shippingPhone,
        shipping_street: shippingStreet,
        shipping_city: shippingCity,
        shipping_state: shippingState,
        shipping_pincode: shippingPincode,
        shipping_coordinates: shippingCoordinates,
        shipping_address: addressText
      }
    };
  }

  /**
   * Sends an email via EmailJS API.
   *
   * @param {Object} params
   * @param {string} params.to_email
   * @param {string} params.to_name
   * @param {string} params.subject
   * @param {string} params.message
   * @param {Object} [params.template_params]
   */
  static async sendEmail({ to_email, to_name, subject, message, template_params = {} }) {
    if (
      !env.EMAILJS_SERVICE_ID ||
      !env.EMAILJS_TEMPLATE_ID ||
      !env.EMAILJS_PUBLIC_KEY ||
      env.EMAILJS_SERVICE_ID.includes('placeholder')
    ) {
      console.log(`[EmailJS DEV MOCK] Sent email to ${to_email} (${to_name}): [${subject}]`);
      return { success: true, mock: true };
    }

    try {
      const payload = {
        service_id: env.EMAILJS_SERVICE_ID,
        template_id: env.EMAILJS_TEMPLATE_ID,
        user_id: env.EMAILJS_PUBLIC_KEY,
        accessToken: env.EMAILJS_PRIVATE_KEY || undefined,
        template_params: {
          to_email,
          email: to_email,
          user_email: to_email,
          reply_to: to_email,
          to_name,
          name: to_name,
          customer_name: to_name,
          company_name: 'AquaPure Water Purifier Systems',
          from_name: 'AquaPure Systems',
          subject,
          title: template_params.title || subject,
          message,
          ...template_params
        }
      };

      const res = await axios.post('https://api.emailjs.com/api/v1.0/email/send', payload, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 10000
      });

      console.log(`[EmailJS] Email sent to ${to_email} (Status: ${res.status})`);
      return { success: true };
    } catch (err) {
      const apiError = err.response?.data || err.message;
      console.warn(`[EmailJS Warning] Failed sending email to ${to_email}:`, apiError);
      if (err.response?.status === 403 && String(apiError).includes('non-browser')) {
        console.warn(
          '[EmailJS Action Required] Enable "Allow EmailJS API for non-browser applications" at https://dashboard.emailjs.com/admin/account/security so server-side emails succeed.'
        );
      }
      return { success: false, status: err.response?.status, error: apiError };
    }
  }

  /**
   * Helper: Formats complete order confirmation details and emails the customer/dealer.
   */
  static async sendOrderConfirmation(order, user) {
    const recipientEmail =
      (user.email && !user.email.includes('.local') ? user.email : null) ||
      user.dealer_profile?.business_email;

    if (!recipientEmail || recipientEmail.includes('.local')) {
      console.log(`[EmailJS] Skipped order email for #${order.order_number} (no valid email address).`);
      return { success: false, skipped: true };
    }

    const { customerName, detailedMessage, template_params } = this.buildOrderConfirmationData(order, user);

    return this.sendEmail({
      to_email: recipientEmail,
      to_name: customerName,
      subject: `Order Confirmed #${order.order_number} - AquaPure Systems`,
      message: detailedMessage,
      template_params
    });
  }

  /**
   * Helper: Sends dealer approval email.
   */
  static async sendDealerApproval(dealerProfile, user) {
    const msg = `Congratulations! Your dealer application for "${dealerProfile.business_name}" has been approved. You can now access exclusive wholesale tier pricing on our mobile app.`;
    return this.sendEmail({
      to_email: dealerProfile.business_email || user.email,
      to_name: dealerProfile.owner_name || user.name,
      subject: `Dealership Approved - Welcome to AquaPure Wholesale Partner Network`,
      message: msg,
      template_params: {
        title: msg,
        business_name: dealerProfile.business_name
      }
    });
  }
}
