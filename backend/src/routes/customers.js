// routes/customers.js
const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const SID = (req) => req.query.storeId || process.env.DEFAULT_STORE_ID;

// GET /api/customers
router.get('/', async (req, res, next) => {
  try {
    const { search, inactive, top, page = 1, limit = 50 } = req.query;
    const sevenDaysAgo = new Date(Date.now() - 7 * 864e5);
    const where = {
      storeId: SID(req),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search } },
        ],
      }),
      ...(inactive === 'true' && { lastOrderAt: { lt: sevenDaysAgo } }),
      ...(top === 'true' && { totalSpent: { gt: 1000 } }),
    };
    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        orderBy: { lastOrderAt: 'desc' },
        skip: (page - 1) * limit,
        take: Number(limit),
      }),
      prisma.customer.count({ where }),
    ]);
    res.json({ data: customers, total, page: Number(page), limit: Number(limit) });
  } catch (e) { next(e); }
});

// GET /api/customers/:id
router.get('/:id', async (req, res, next) => {
  try {
    const customer = await prisma.customer.findUnique({
      where: { id: req.params.id },
      include: {
        orders: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: { items: true },
        },
      },
    });
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    res.json(customer);
  } catch (e) { next(e); }
});

// PATCH /api/customers/:id
router.patch('/:id', async (req, res, next) => {
  try {
    const { name, address, lang, notes, blocked } = req.body;
    const customer = await prisma.customer.update({
      where: { id: req.params.id },
      data: { name, address, lang, notes, blocked },
    });
    res.json(customer);
  } catch (e) { next(e); }
});

module.exports = router;
