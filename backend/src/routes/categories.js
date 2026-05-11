// routes/categories.js
const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const SID = (req) => req.query.storeId || process.env.DEFAULT_STORE_ID;

router.get('/', async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      where: { storeId: SID(req), active: true },
      include: { _count: { select: { products: true } } },
      orderBy: { sortOrder: 'asc' },
    });
    res.json(categories);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, emoji, sortOrder } = req.body;
    const cat = await prisma.category.create({
      data: { storeId: SID(req), name, emoji, sortOrder: sortOrder || 0 },
    });
    res.status(201).json(cat);
  } catch (e) { next(e); }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const cat = await prisma.category.update({ where: { id: req.params.id }, data: req.body });
    res.json(cat);
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await prisma.category.update({ where: { id: req.params.id }, data: { active: false } });
    res.json({ success: true });
  } catch (e) { next(e); }
});

module.exports = router;
