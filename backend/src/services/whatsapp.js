// services/whatsapp.js — WhatsApp Business Cloud API
// Meta Graph API v19.0

const axios = require('axios');

const WA_API_URL = `https://graph.facebook.com/v19.0`;
const ACCESS_TOKEN = process.env.WA_ACCESS_TOKEN;
const ADMIN_PHONE  = process.env.ADMIN_WA_PHONE; // Store owner's WhatsApp

// ─── SEND MESSAGE ─────────────────────────────────────
async function sendWhatsAppMessage({ to, phoneNumberId, text, suggestions = [] }) {
  const pid = phoneNumberId || process.env.WA_PHONE_NUMBER_ID;
  const body = buildMessageBody(to, text, suggestions);

  try {
    const res = await axios.post(
      `${WA_API_URL}/${pid}/messages`,
      body,
      { headers: { Authorization: `Bearer ${ACCESS_TOKEN}`, 'Content-Type': 'application/json' } }
    );
    return res.data;
  } catch (err) {
    console.error('WhatsApp send error:', err.response?.data || err.message);
    throw err;
  }
}

function buildMessageBody(to, text, suggestions) {
  // Use interactive reply buttons when suggestions are provided (max 3)
  if (suggestions?.length && suggestions.length <= 3) {
    return {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'interactive',
      interactive: {
        type: 'button',
        body: { text },
        action: {
          buttons: suggestions.slice(0, 3).map((s, i) => ({
            type: 'reply',
            reply: { id: `qr_${i}`, title: s.slice(0, 20) }, // WA title max 20 chars
          })),
        },
      },
    };
  }

  // Plain text message
  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'text',
    text: { preview_url: false, body: text },
  };
}

// ─── ORDER STATUS UPDATE ──────────────────────────────
async function sendStatusUpdate(order) {
  const statusMessages = {
    CONFIRMED:         `✅ Order ${order.orderNumber} confirmed!\n\nWe're preparing your order. You'll be notified when it's out for delivery.`,
    PACKING:           `📦 Your order ${order.orderNumber} is being packed now!`,
    OUT_FOR_DELIVERY:  `🚚 Your order ${order.orderNumber} is on the way!\n\nEstimated delivery: 30–60 minutes. Our delivery partner will call you.`,
    DELIVERED:         `✅ Order ${order.orderNumber} delivered successfully!\n\nThank you for shopping with SR Department Store 🙏\n\nWould you like to reorder? Just reply "reorder".`,
    CANCELLED:         `❌ Order ${order.orderNumber} has been cancelled.\n\nPlease contact us for help. We're sorry for the inconvenience.`,
  };

  const text = statusMessages[order.status];
  if (!text) return;

  await sendWhatsAppMessage({
    to: order.customer.phone,
    text,
    suggestions: order.status === 'DELIVERED' ? ['Reorder same', 'New order', 'Leave feedback'] : [],
  });
}

// ─── NOTIFY ADMIN ─────────────────────────────────────
async function notifyAdmin(order, customer) {
  if (!ADMIN_PHONE) return;
  const items = order.items.map(i => `• ${i.name} × ${i.quantity} — ₹${i.total}`).join('\n');
  const text = `🛒 *New Order ${order.orderNumber}*\n\nCustomer: ${customer.name || customer.phone}\nPhone: ${customer.phone}\n\n${items}\n\n💰 Total: ₹${order.total}\n💳 Payment: ${order.paymentMethod || 'COD'}\n\n_Tap to open dashboard_`;

  await sendWhatsAppMessage({ to: ADMIN_PHONE, text });
}

// ─── BROADCAST ────────────────────────────────────────
async function sendBroadcast({ phones, message, phoneNumberId }) {
  const pid = phoneNumberId || process.env.WA_PHONE_NUMBER_ID;
  const results = { sent: 0, failed: 0, errors: [] };

  // Batch send with 500ms delay to respect rate limits
  for (const phone of phones) {
    try {
      await sendWhatsAppMessage({ to: phone, phoneNumberId: pid, text: message });
      results.sent++;
      await new Promise(r => setTimeout(r, 500));
    } catch (err) {
      results.failed++;
      results.errors.push({ phone, error: err.message });
    }
  }

  return results;
}

// ─── DOWNLOAD MEDIA ───────────────────────────────────
async function downloadMedia(mediaId) {
  // Step 1: Get media URL
  const meta = await axios.get(`${WA_API_URL}/${mediaId}`, {
    headers: { Authorization: `Bearer ${ACCESS_TOKEN}` },
  });
  const mediaUrl = meta.data.url;

  // Step 2: Download using authenticated request
  const response = await axios.get(mediaUrl, {
    headers: { Authorization: `Bearer ${ACCESS_TOKEN}` },
    responseType: 'arraybuffer',
  });

  // Save to temp and return path (caller handles transcription)
  const fs = require('fs');
  const path = `/tmp/media_${mediaId}_${Date.now()}`;
  fs.writeFileSync(path, response.data);
  return path;
}

// ─── SEND TEMPLATE (for proactive messages) ───────────
async function sendTemplate({ to, templateName, languageCode = 'en', components = [] }) {
  const pid = process.env.WA_PHONE_NUMBER_ID;
  return axios.post(`${WA_API_URL}/${pid}/messages`, {
    messaging_product: 'whatsapp',
    to,
    type: 'template',
    template: { name: templateName, language: { code: languageCode }, components },
  }, { headers: { Authorization: `Bearer ${ACCESS_TOKEN}` } });
}

module.exports = { sendWhatsAppMessage, sendStatusUpdate, notifyAdmin, sendBroadcast, downloadMedia, sendTemplate };
