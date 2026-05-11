// routes/products.js
const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// GET /api/products — list with filters
router.get('/', async (req, res, next) => {
  try {
    const { storeId, categoryId, search, lowStock, active = 'true', page = 1, limit = 50 } = req.query;
    const where = {
      storeId: storeId || process.env.DEFAULT_STORE_ID,
      active: active === 'true',
      ...(categoryId && { categoryId }),
      ...(lowStock === 'true' && { stock: { lte: prisma.raw('low_stock_at') } }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { nameTA: { contains: search, mode: 'insensitive' } },
          { sku: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: { category: { select: { name: true, emoji: true } } },
        orderBy: { name: 'asc' },
        skip: (page - 1) * limit,
        take: Number(limit),
      }),
      prisma.product.count({ where }),
    ]);
    res.json({ data: products, total, page: Number(page), limit: Number(limit) });
  } catch (e) { next(e); }
});

// GET /api/products/:id
router.get('/:id', async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { category: true },
    });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (e) { next(e); }
});

// POST /api/products
router.post('/', async (req, res, next) => {
  try {
    const { storeId, categoryId, name, nameTA, description, emoji, price, mrp, unit, stock, lowStockAt, sku } = req.body;
    const product = await prisma.product.create({
      data: { storeId: storeId || process.env.DEFAULT_STORE_ID, categoryId, name, nameTA, description, emoji, price, mrp, unit, stock: stock || 0, lowStockAt: lowStockAt || 10, sku },
    });
    res.status(201).json(product);
  } catch (e) { next(e); }
});

// PATCH /api/products/:id
router.patch('/:id', async (req, res, next) => {
  try {
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json(product);
  } catch (e) { next(e); }
});

// PATCH /api/products/:id/stock — quick stock update
router.patch('/:id/stock', async (req, res, next) => {
  try {
    const { adjustment, set } = req.body;
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: {
        stock: set !== undefined
          ? set
          : { increment: adjustment || 0 },
      },
    });
    res.json({ id: product.id, stock: product.stock });
  } catch (e) { next(e); }
});

// DELETE /api/products/:id — soft delete
router.delete('/:id', async (req, res, next) => {
  try {
    await prisma.product.update({ where: { id: req.params.id }, data: { active: false } });
    res.json({ success: true });
  } catch (e) { next(e); }
});

module.exports = router;
