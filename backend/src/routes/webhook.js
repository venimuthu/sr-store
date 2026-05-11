// routes/webhook.js — WhatsApp Business API Webhook
// Handles incoming messages from Meta / Twilio

const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { processMessage } = require('../services/aiChat');
const { sendWhatsAppMessage, downloadMedia } = require('../services/whatsapp');
const crypto = require('crypto');

const VERIFY_TOKEN  = process.env.WA_VERIFY_TOKEN;
const APP_SECRET    = process.env.WA_APP_SECRET;
const DEFAULT_STORE = process.env.DEFAULT_STORE_ID;

// ─── SIGNATURE VERIFICATION ───────────────────────────
function verifySignature(req) {
  const sig = req.headers['x-hub-signature-256'] || '';
  const expected = 'sha256=' + crypto
    .createHmac('sha256', APP_SECRET)
    .update(JSON.stringify(req.body))
    .digest('hex');
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

// ─── GET — webhook verification (Meta handshake) ─────
router.get('/', (req, res) => {
  const { 'hub.mode': mode, 'hub.verify_token': token, 'hub.challenge': challenge } = req.query;
  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('WhatsApp webhook verified');
    return res.send(challenge);
  }
  res.sendStatus(403);
});

// ─── POST — incoming messages ─────────────────────────
router.post('/', async (req, res) => {
  // Acknowledge immediately — WhatsApp expects 200 within 3s
  res.sendStatus(200);

  try {
    if (!verifySignature(req)) {
      console.warn('Invalid WhatsApp signature — ignoring');
      return;
    }

    const entry = req.body?.entry?.[0];
    const changes = entry?.changes?.[0];
    const value = changes?.value;

    if (!value?.messages?.length) return; // status update, not a message

    for (const msg of value.messages) {
      await handleIncomingMessage(msg, value.contacts?.[0], value.metadata);
    }
  } catch (err) {
    console.error('Webhook processing error:', err);
  }
});

async function handleIncomingMessage(msg, contact, metadata) {
  const fromPhone = '+' + msg.from;
  const waMessageId = msg.id;

  // Get or create customer
  let customer = await prisma.customer.findUnique({
    where: { storeId_phone: { storeId: DEFAULT_STORE, phone: fromPhone } },
  });
  if (!customer) {
    customer = await prisma.customer.create({
      data: {
        storeId: DEFAULT_STORE,
        phone: fromPhone,
        name: contact?.profile?.name || null,
      },
    });
  }

  // Get or create conversation
  let conversation = await prisma.conversation.findFirst({
    where: { storeId: DEFAULT_STORE, customerId: customer.id },
    orderBy: { updatedAt: 'desc' },
  });
  if (!conversation || isConversationStale(conversation)) {
    conversation = await prisma.conversation.create({
      data: {
        storeId: DEFAULT_STORE,
        customerId: customer.id,
        stage: 'idle',
        cartData: [],
        context: [],
      },
    });
  }

  // Extract text content
  let userText = '';
  let mediaUrl = null;
  let mediaType = null;

  if (msg.type === 'text') {
    userText = msg.text?.body || '';
  } else if (msg.type === 'audio' || msg.type === 'voice') {
    // Voice-to-text via OpenAI Whisper
    const { transcribeAudio } = require('../services/ai');
    const audioUrl = await downloadMedia(msg.audio?.id || msg.voice?.id);
    userText = await transcribeAudio(audioUrl);
    mediaType = 'audio';
    mediaUrl = audioUrl;
  } else if (msg.type === 'image') {
    userText = msg.image?.caption || 'I sent an image';
    mediaType = 'image';
  } else if (msg.type === 'interactive') {
    // Button replies / list selections
    userText = msg.interactive?.button_reply?.title
             || msg.interactive?.list_reply?.title
             || '';
  } else {
    return; // Unsupported type
  }

  if (!userText.trim()) return;

  // Save incoming message
  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      role: 'user',
      content: userText,
      waMessageId,
      mediaUrl,
      mediaType,
    },
  });

  // Process with AI and get response
  const { reply, updatedConversation, order } = await processMessage({
    userText,
    customer,
    conversation,
    storeId: DEFAULT_STORE,
  });

  // Save AI reply
  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      role: 'assistant',
      content: reply.text,
      tokens: reply.tokens,
    },
  });

  // Update conversation state
  await prisma.conversation.update({
    where: { id: conversation.id },
    data: {
      stage: updatedConversation.stage,
      cartData: updatedConversation.cartData,
      context: updatedConversation.context,
      updatedAt: new Date(),
    },
  });

  // Send WhatsApp reply
  await sendWhatsAppMessage({
    to: fromPhone,
    phoneNumberId: metadata.phone_number_id,
    ...reply,
  });

  // If order was created, notify admin
  if (order) {
    const { notifyAdmin } = require('../services/whatsapp');
    await notifyAdmin(order, customer);
  }
}

function isConversationStale(conv) {
  const hoursSince = (Date.now() - new Date(conv.updatedAt)) / 36e5;
  return hoursSince > 4; // Start fresh after 4 hours
}

module.exports = router;
