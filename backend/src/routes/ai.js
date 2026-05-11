// routes/ai.js
const router = require('express').Router();
const { generateBroadcastMessage, generateBusinessInsights } = require('../services/aiChat');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// POST /api/ai/generate-message
router.post('/generate-message', async (req, res, next) => {
  try {
    const { title, audience, products, lang } = req.body;
    const message = await generateBroadcastMessage({ title, audience, products, lang });
    res.json({ message });
  } catch (e) { next(e); }
});

// GET /api/ai/insights
router.get('/insights', async (req, res, next) => {
  try {
    const storeId = req.query.storeId || process.env.DEFAULT_STORE_ID;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const weekAgo = new Date(Date.now() - 7 * 864e5);
    const [todayOrders, weekRevenue, topProducts] = await Promise.all([
      prisma.order.count({ where: { storeId, createdAt: { gte: today } } }),
      prisma.order.aggregate({ where: { storeId, createdAt: { gte: weekAgo } }, _sum: { total: true } }),
      prisma.orderItem.groupBy({ by: ['name'], where: { order: { storeId, createdAt: { gte: weekAgo } } }, _sum: { quantity: true }, orderBy: { _sum: { quantity: 'desc' } }, take: 5 }),
    ]);
    const insights = await generateBusinessInsights({ todayOrders, weekRevenue: weekRevenue._sum.total, topProducts });
    res.json(insights);
  } catch (e) { next(e); }
});

// POST /api/ai/reorder-reminders — identify customers due for reorder
router.post('/reorder-reminders', async (req, res, next) => {
  try {
    const storeId = req.query.storeId || process.env.DEFAULT_STORE_ID;
    const sevenDaysAgo = new Date(Date.now() - 7 * 864e5);
    const customers = await prisma.customer.findMany({
      where: { storeId, lastOrderAt: { lt: sevenDaysAgo }, blocked: false },
      select: { id: true, name: true, phone: true, lastOrderAt: true },
    });
    res.json({ count: customers.length, customers });
  } catch (e) { next(e); }
});

module.exports = router;
