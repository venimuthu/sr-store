// routes/broadcasts.js
const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { sendBroadcast } = require('../services/whatsapp');
const { generateBroadcastMessage } = require('../services/aiChat');

const SID = () => process.env.DEFAULT_STORE_ID;

// GET /api/broadcasts
router.get('/', async (req, res, next) => {
  try {
    const broadcasts = await prisma.broadcast.findMany({
      where: { storeId: SID() },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    res.json(broadcasts);
  } catch (e) { next(e); }
});

// POST /api/broadcasts — create & send
router.post('/', async (req, res, next) => {
  try {
    const { title, message, audience = 'all', scheduledAt, generateWithAI, products } = req.body;

    let finalMessage = message;
    if (generateWithAI) {
      finalMessage = await generateBroadcastMessage({ title, audience, products, lang: 'en' });
    }

    const broadcast = await prisma.broadcast.create({
      data: {
        storeId: SID(),
        title,
        message: finalMessage,
        audience,
        status: scheduledAt ? 'SCHEDULED' : 'SENDING',
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      },
    });

    if (!scheduledAt) {
      // Send immediately
      const phones = await getAudiencePhones(audience);
      const results = await sendBroadcast({ phones, message: finalMessage });
      await prisma.broadcast.update({
        where: { id: broadcast.id },
        data: { status: 'SENT', sentCount: results.sent, failedCount: results.failed, sentAt: new Date() },
      });
      return res.json({ ...broadcast, sentCount: results.sent, failedCount: results.failed });
    }

    res.json(broadcast);
  } catch (e) { next(e); }
});

// POST /api/broadcasts/generate — AI message generation preview
router.post('/generate', async (req, res, next) => {
  try {
    const { title, audience, products, lang } = req.body;
    const message = await generateBroadcastMessage({ title, audience, products, lang });
    res.json({ message });
  } catch (e) { next(e); }
});

async function getAudiencePhones(audience) {
  const sid = SID();
  const where = { storeId: sid, blocked: false };
  const sevenDaysAgo = new Date(Date.now() - 7 * 864e5);

  if (audience === 'repeat') {
    where.totalOrders = { gt: 1 };
  } else if (audience === 'inactive') {
    where.lastOrderAt = { lt: sevenDaysAgo };
  } else if (audience === 'top') {
    where.totalSpent = { gt: 1000 };
  }

  const customers = await prisma.customer.findMany({ where, select: { phone: true } });
  return customers.map(c => c.phone);
}

module.exports = router;
