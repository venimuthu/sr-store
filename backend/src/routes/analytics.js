// routes/analytics.js
const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { generateBusinessInsights } = require('../services/aiChat');

const SID = () => process.env.DEFAULT_STORE_ID;

// GET /api/analytics/summary — dashboard metrics
router.get('/summary', async (req, res, next) => {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const weekAgo = new Date(Date.now() - 7 * 864e5);

    const [
      todayOrders,
      todayRevenue,
      weekRevenue,
      totalCustomers,
      pendingOrders,
      aiAssistedOrders,
      topProducts,
      lowStock,
    ] = await Promise.all([
      prisma.order.count({ where: { storeId: SID(), createdAt: { gte: today }, status: { not: 'CANCELLED' } } }),
      prisma.order.aggregate({ where: { storeId: SID(), createdAt: { gte: today }, status: { not: 'CANCELLED' } }, _sum: { total: true } }),
      prisma.order.aggregate({ where: { storeId: SID(), createdAt: { gte: weekAgo }, status: { not: 'CANCELLED' } }, _sum: { total: true } }),
      prisma.customer.count({ where: { storeId: SID() } }),
      prisma.order.count({ where: { storeId: SID(), status: { in: ['PENDING', 'CONFIRMED', 'PACKING', 'OUT_FOR_DELIVERY'] } } }),
      prisma.order.count({ where: { storeId: SID(), aiAssisted: true, createdAt: { gte: today } } }),
      prisma.orderItem.groupBy({
        by: ['productId', 'name'],
        where: { order: { storeId: SID(), createdAt: { gte: weekAgo } } },
        _sum: { quantity: true, total: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5,
      }),
      prisma.product.findMany({
        where: { storeId: SID(), active: true, stock: { lte: 10 } },
        select: { id: true, name: true, stock: true, lowStockAt: true },
        orderBy: { stock: 'asc' },
        take: 10,
      }),
    ]);

    res.json({
      today: {
        orders: todayOrders,
        revenue: Number(todayRevenue._sum.total || 0),
        aiAssisted: aiAssistedOrders,
        pending: pendingOrders,
      },
      week: { revenue: Number(weekRevenue._sum.total || 0) },
      customers: { total: totalCustomers },
      topProducts,
      lowStock,
    });
  } catch (e) { next(e); }
});

// GET /api/analytics/hourly — orders by hour for today
router.get('/hourly', async (req, res, next) => {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const orders = await prisma.order.findMany({
      where: { storeId: SID(), createdAt: { gte: today }, status: { not: 'CANCELLED' } },
      select: { createdAt: true, total: true },
    });
    const hours = Array.from({ length: 24 }, (_, h) => ({ hour: h, orders: 0, revenue: 0 }));
    for (const o of orders) {
      const h = new Date(o.createdAt).getHours();
      hours[h].orders++;
      hours[h].revenue += Number(o.total);
    }
    res.json(hours.filter((_, i) => i >= 6 && i <= 22)); // 6 AM – 10 PM
  } catch (e) { next(e); }
});

// GET /api/analytics/trends — 7-day revenue trend
router.get('/trends', async (req, res, next) => {
  try {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const start = new Date(Date.now() - i * 864e5); start.setHours(0, 0, 0, 0);
      const end = new Date(start); end.setHours(23, 59, 59, 999);
      const agg = await prisma.order.aggregate({
        where: { storeId: SID(), createdAt: { gte: start, lte: end }, status: { not: 'CANCELLED' } },
        _sum: { total: true }, _count: { id: true },
      });
      days.push({
        date: start.toISOString().split('T')[0],
        orders: agg._count.id,
        revenue: Number(agg._sum.total || 0),
      });
    }
    res.json(days);
  } catch (e) { next(e); }
});

// GET /api/analytics/insights — AI-generated business insights
router.get('/insights', async (req, res, next) => {
  try {
    const summary = await (async () => {
      const r = await fetch(`http://localhost:${process.env.PORT || 4000}/api/analytics/summary`);
      return r.json();
    })();
    const insights = await generateBusinessInsights(summary);
    res.json(insights);
  } catch (e) { next(e); }
});

module.exports = router;
