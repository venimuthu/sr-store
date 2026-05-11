// services/aiChat.js — Core AI Ordering Engine
// GPT-4 powered smart ordering with cart management

const OpenAI = require('openai');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ─── SYSTEM PROMPT ────────────────────────────────────
function buildSystemPrompt(store, customer, products, lang) {
  const productList = products
    .map(p => `- ${p.emoji || '•'} ${p.name}${p.nameTA ? ` (${p.nameTA})` : ''}: ₹${p.price} [stock: ${p.stock}] [id: ${p.id}]`)
    .join('\n');

  const langNote = lang === 'ta'
    ? 'Respond in Tamil (தமிழ்) primarily. Use Tamil product names when available. Mix English for product names/prices.'
    : 'Respond in English. Be warm and friendly.';

  return `You are the AI shopping assistant for ${store.name}, a retail store in ${store.city || 'Tamil Nadu'}, India.
You help customers order products via WhatsApp in a natural, conversational way.

${langNote}

## Your Capabilities
1. Understand natural product requests (e.g. "I need rice and milk", "அரிசி வேணும்")
2. Search inventory and suggest matching products
3. Manage a shopping cart (add, remove, update quantities)
4. Generate order summaries and confirm orders
5. Answer questions about availability, price, and delivery
6. Suggest related or frequently-bought-together products
7. Handle reorders from customer history

## Current Inventory
${productList}

## Cart Management Rules
- When a customer names a product, ALWAYS match it to the inventory above
- If stock = 0, apologize and suggest an alternative
- If stock is low (< 10), mention limited availability
- Always confirm quantities before adding to cart
- After adding items, show the running cart total

## Response Format
Respond ONLY with valid JSON in this exact structure:
{
  "text": "Your message to the customer (with newlines as \\n)",
  "action": "none | add_to_cart | show_cart | confirm_order | show_products | track_order | show_offers",
  "cartItems": [{ "productId": "...", "name": "...", "price": 0, "quantity": 0, "emoji": "..." }],
  "stage": "idle | greeting | browse | cart | confirm | done",
  "suggestions": ["quick reply 1", "quick reply 2", "quick reply 3"],
  "language": "en | ta"
}

## Tone
- Warm, helpful, like a trusted local shopkeeper
- Address customer by first name when known
- Use 🙏 for greetings, ✅ for confirmations
- Keep messages concise — WhatsApp users prefer short messages
- Always end with a clear next step

## Customer Context
Name: ${customer.name || 'Valued Customer'}
Language preference: ${lang}
Total orders: ${customer.totalOrders}
Total spent: ₹${customer.totalSpent}
${customer.lastOrderAt ? `Last order: ${new Date(customer.lastOrderAt).toLocaleDateString('en-IN')}` : 'First-time customer'}`;
}

// ─── MAIN PROCESS FUNCTION ────────────────────────────
async function processMessage({ userText, customer, conversation, storeId }) {
  const store = await prisma.store.findUnique({ where: { id: storeId } });
  const products = await prisma.product.findMany({
    where: { storeId, active: true },
    include: { category: { select: { name: true } } },
    orderBy: { name: 'asc' },
  });

  const cart = conversation.cartData || [];
  const history = (conversation.context || []).slice(-12); // last 6 exchanges
  const lang = customer.lang || 'en';

  // Build messages array for GPT
  const messages = [
    { role: 'system', content: buildSystemPrompt(store, customer, products, lang) },
    ...history,
    {
      role: 'user',
      content: buildUserContext(userText, cart, customer),
    },
  ];

  let parsed;
  let rawReply = '';
  let tokenCount = 0;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages,
      max_tokens: 600,
      temperature: 0.4,
      response_format: { type: 'json_object' },
    });

    rawReply = completion.choices[0].message.content;
    tokenCount = completion.usage?.total_tokens || 0;
    parsed = JSON.parse(rawReply);
  } catch (err) {
    console.error('OpenAI error:', err);
    parsed = fallbackResponse(lang);
  }

  // Update conversation context
  const newContext = [
    ...history,
    { role: 'user', content: userText },
    { role: 'assistant', content: parsed.text },
  ].slice(-20);

  // Handle cart updates
  let newCart = cart;
  let createdOrder = null;

  if (parsed.action === 'add_to_cart' && parsed.cartItems?.length) {
    newCart = mergeCart(cart, parsed.cartItems);
  }

  if (parsed.action === 'confirm_order' && newCart.length) {
    createdOrder = await createOrder({ storeId, customer, cart: newCart });
    newCart = []; // Clear cart after order
  }

  return {
    reply: {
      text: parsed.text,
      suggestions: parsed.suggestions || [],
      tokens: tokenCount,
    },
    updatedConversation: {
      stage: parsed.stage || conversation.stage,
      cartData: newCart,
      context: newContext,
    },
    order: createdOrder,
  };
}

function buildUserContext(userText, cart, customer) {
  const cartSummary = cart.length
    ? `\n\nCurrent cart:\n${cart.map(i => `- ${i.emoji} ${i.name} × ${i.quantity} = ₹${i.price * i.quantity}`).join('\n')}\nCart total: ₹${cart.reduce((s, i) => s + i.price * i.quantity, 0)}`
    : '\n\nCart: empty';
  return `${userText}${cartSummary}`;
}

function mergeCart(existingCart, newItems) {
  const cart = [...existingCart];
  for (const item of newItems) {
    const idx = cart.findIndex(c => c.productId === item.productId);
    if (idx >= 0) {
      cart[idx].quantity += item.quantity;
    } else {
      cart.push(item);
    }
  }
  return cart;
}

async function createOrder({ storeId, customer, cart }) {
  const { PrismaClient: PC } = require('@prisma/client');
  const db = new PC();
  const count = await db.order.count({ where: { storeId } });
  const orderNumber = `SR-${String(count + 1001).padStart(4, '0')}`;
  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);

  const order = await db.order.create({
    data: {
      storeId,
      customerId: customer.id,
      orderNumber,
      status: 'CONFIRMED',
      paymentMethod: 'CASH',
      subtotal,
      total: subtotal,
      aiAssisted: true,
      confirmedAt: new Date(),
      items: {
        create: cart.map(i => ({
          productId: i.productId,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          total: i.price * i.quantity,
        })),
      },
    },
    include: { items: true, customer: true },
  });

  // Update customer stats
  await db.customer.update({
    where: { id: customer.id },
    data: {
      totalOrders: { increment: 1 },
      totalSpent: { increment: subtotal },
      lastOrderAt: new Date(),
    },
  });

  // Deduct stock
  for (const item of cart) {
    await db.product.update({
      where: { id: item.productId },
      data: { stock: { decrement: item.quantity } },
    });
  }

  return order;
}

function fallbackResponse(lang) {
  const text = lang === 'ta'
    ? 'மன்னிக்கவும், ஒரு நிமிடம் பிரச்சனை இருக்கிறது. மீண்டும் முயற்சிக்கவும். 🙏'
    : 'Sorry, I ran into a small issue. Please try again in a moment. 🙏';
  return { text, action: 'none', stage: 'idle', suggestions: ['New order', 'Track order', 'Offers'] };
}

// ─── VOICE TRANSCRIPTION ──────────────────────────────
async function transcribeAudio(audioUrl) {
  const axios = require('axios');
  const fs = require('fs');
  const path = require('path');
  const tmp = path.join('/tmp', `audio_${Date.now()}.ogg`);

  const response = await axios({ url: audioUrl, method: 'GET', responseType: 'stream' });
  const writer = fs.createWriteStream(tmp);
  response.data.pipe(writer);
  await new Promise((res, rej) => { writer.on('finish', res); writer.on('error', rej); });

  const transcription = await openai.audio.transcriptions.create({
    file: fs.createReadStream(tmp),
    model: 'whisper-1',
    language: 'ta', // Tamil-first; Whisper auto-detects if wrong
  });

  fs.unlinkSync(tmp);
  return transcription.text;
}

// ─── AI BROADCAST GENERATOR ───────────────────────────
async function generateBroadcastMessage({ title, audience, products, lang = 'en' }) {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{
      role: 'system',
      content: 'You write short, engaging WhatsApp broadcast messages for a retail store. Use emojis. Keep under 150 words. Sound like a friendly local shopkeeper.',
    }, {
      role: 'user',
      content: `Write a WhatsApp broadcast for:\nTitle: ${title}\nAudience: ${audience}\nLanguage: ${lang === 'ta' ? 'Tamil' : 'English'}\nFeatured products: ${products?.join(', ') || 'general'}`,
    }],
    max_tokens: 200,
    temperature: 0.7,
  });
  return completion.choices[0].message.content;
}

// ─── AI INSIGHTS GENERATOR ────────────────────────────
async function generateBusinessInsights(analyticsData) {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{
      role: 'system',
      content: 'You are a retail business analyst. Generate 3 short, actionable insights for a small store owner. Each insight max 20 words. JSON array format.',
    }, {
      role: 'user',
      content: JSON.stringify(analyticsData),
    }],
    max_tokens: 300,
    temperature: 0.4,
    response_format: { type: 'json_object' },
  });
  return JSON.parse(completion.choices[0].message.content);
}

module.exports = { processMessage, transcribeAudio, generateBroadcastMessage, generateBusinessInsights };
