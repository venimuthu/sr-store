// routes/orders.js
const router = require('express').Router();
const { PrismaClient, OrderStatus } = require('@prisma/client');
const prisma = new PrismaClient();

// GET /api/orders
router.get('/', async (req, res, next) => {
  try {
    const { storeId, status, customerId, from, to, page = 1, limit = 20 } = req.query;
    const where = {
      storeId: storeId || process.env.DEFAULT_STORE_ID,
      ...(status && { status }),
      ...(customerId && { customerId }),
      ...(from || to) && {
        createdAt: {
          ...(from && { gte: new Date(from) }),
          ...(to   && { lte: new Date(to) }),
        },
      },
    };
    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          customer: { select: { name: true, phone: true } },
          items: { include: { product: { select: { name: true, emoji: true } } } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: Number(limit),
      }),
      prisma.order.count({ where }),
    ]);
    res.json({ data: orders, total, page: Number(page), limit: Number(limit) });
  } catch (e) { next(e); }
});

// GET /api/orders/:id
router.get('/:id', async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        customer: true,
        items: { include: { product: true } },
      },
    });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (e) { next(e); }
});

// POST /api/orders — create order (from WhatsApp cart confirmation)
router.post('/', async (req, res, next) => {
  try {
    const { storeId, customerId, items, paymentMethod, deliveryAddr, notes, aiAssisted } = req.body;
    const sid = storeId || process.env.DEFAULT_STORE_ID;

    // Validate stock & fetch prices
    const productIds = items.map(i => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, storeId: sid },
    });

    const productMap = Object.fromEntries(products.map(p => [p.id, p]));
    let subtotal = 0;
    const orderItems = items.map(item => {
      const p = productMap[item.productId];
      if (!p) throw Object.assign(new Error(`Product ${item.productId} not found`), { status: 400 });
      if (p.stock < item.quantity) throw Object.assign(new Error(`Insufficient stock for ${p.name}`), { status: 400 });
      const total = Number(p.price) * item.quantity;
      subtotal += total;
      return { productId: p.id, name: p.name, price: p.price, quantity: item.quantity, total };
    });

    // Generate order number
    const count = await prisma.order.count({ where: { storeId: sid } });
    const orderNumber = `SR-${String(count + 1001).padStart(4, '0')}`;

    // Create order + deduct stock atomically
    const order = await prisma.$transaction(async (tx) => {
      const o = await tx.order.create({
        data: {
          storeId: sid,
          customerId,
          orderNumber,
          status: 'CONFIRMED',
          paymentMethod,
          subtotal,
          total: subtotal,
          deliveryAddr,
          notes,
          aiAssisted: aiAssisted || false,
          confirmedAt: new Date(),
          items: { create: orderItems },
        },
        include: { items: true, customer: true },
      });

      // Deduct stock
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      // Update customer stats
      await tx.customer.update({
        where: { id: customerId },
        data: {
          totalOrders: { increment: 1 },
          totalSpent: { increment: subtotal },
          lastOrderAt: new Date(),
        },
      });

      return o;
    });

    res.status(201).json(order);
  } catch (e) { next(e); }
});

// PATCH /api/orders/:id/status
router.patch('/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    const updates = { status };
    if (status === 'DELIVERED') updates.deliveredAt = new Date();
    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: updates,
      include: { customer: { select: { phone: true, name: true } } },
    });

    // Trigger WhatsApp notification
    const { sendStatusUpdate } = require('../services/whatsapp');
    await sendStatusUpdate(order);

    res.json(order);
  } catch (e) { next(e); }
});

module.exports = router;
