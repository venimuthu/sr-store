// prisma/seed.js — Seeds SR Department Store with demo data
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding SR Department Store...');

  // Create store
  const store = await prisma.store.upsert({
    where: { phone: '+919876500001' },
    update: {},
    create: {
      name: 'SR Department Store',
      phone: '+919876500001',
      address: 'No. 12, GST Road',
      city: 'Tambaram',
      timezone: 'Asia/Kolkata',
      currency: 'INR',
    },
  });
  console.log('Store:', store.id);

  // Save store ID to .env hint
  console.log(`\nAdd to your .env:\nDEFAULT_STORE_ID=${store.id}\n`);

  // Categories
  const cats = await Promise.all([
    { name: 'Groceries',   emoji: '🌾', sortOrder: 1 },
    { name: 'Dairy',       emoji: '🥛', sortOrder: 2 },
    { name: 'Snacks',      emoji: '🍪', sortOrder: 3 },
    { name: 'Electronics', emoji: '🔌', sortOrder: 4 },
    { name: 'Home Care',   emoji: '🧴', sortOrder: 5 },
    { name: 'Pharma',      emoji: '💊', sortOrder: 6 },
    { name: 'Clothing',    emoji: '👕', sortOrder: 7 },
    { name: 'Vegetables',  emoji: '🥦', sortOrder: 8 },
  ].map(c => prisma.category.upsert({
    where: { id: `${store.id}-${c.name}` },
    update: {},
    create: { id: `${store.id}-${c.name}`, storeId: store.id, ...c },
  })));

  const catMap = Object.fromEntries(cats.map(c => [c.name, c.id]));

  // Products
  const products = [
    { name: 'Ponni Rice 5kg',     nameTA: 'பொன்னி அரிசி 5கி',  emoji: '🌾', price: 285, mrp: 316, stock: 48, cat: 'Groceries' },
    { name: 'Seeraga Samba 5kg',  nameTA: 'சீரக சம்பா 5கி',    emoji: '🌾', price: 320, mrp: 350, stock: 22, cat: 'Groceries' },
    { name: 'Aashirvaad Atta 5kg',nameTA: 'ஆட்டா 5கி',          emoji: '🌾', price: 290, mrp: 320, stock: 18, cat: 'Groceries' },
    { name: 'Toor Dal 1kg',        nameTA: 'துவரம் பருப்பு 1கி', emoji: '🫘', price: 145, mrp: 160, stock: 32, cat: 'Groceries' },
    { name: 'Sugar 1kg',           nameTA: 'சர்க்கரை 1கி',      emoji: '🧂', price: 48,  mrp: 55,  stock: 5,  cat: 'Groceries' },
    { name: 'Idhayam Oil 1L',      nameTA: 'இதயம் எண்ணெய் 1L', emoji: '🫙', price: 195, mrp: 220, stock: 8,  cat: 'Groceries' },
    { name: 'Aavin Milk 1L',       nameTA: 'ஆவின் பால் 1L',     emoji: '🥛', price: 62,  mrp: 62,  stock: 120,cat: 'Dairy' },
    { name: 'Aavin Milk 500ml',    nameTA: 'ஆவின் பால் 500ml',  emoji: '🥛', price: 32,  mrp: 32,  stock: 80, cat: 'Dairy' },
    { name: 'Curd 500g',           nameTA: 'தயிர் 500கி',        emoji: '🍶', price: 35,  mrp: 40,  stock: 45, cat: 'Dairy' },
    { name: 'Paneer 200g',         nameTA: 'பனீர் 200கி',        emoji: '🧀', price: 90,  mrp: 100, stock: 20, cat: 'Dairy' },
    { name: 'Butter 100g',         nameTA: 'வெண்ணெய் 100கி',    emoji: '🧈', price: 55,  mrp: 60,  stock: 30, cat: 'Dairy' },
    { name: 'Britannia Good Day',  nameTA: 'பிரிட்டானியா',       emoji: '🍪', price: 40,  mrp: 40,  stock: 200,cat: 'Snacks' },
    { name: 'Lays Chips 30g',      nameTA: 'லேஸ் சிப்ஸ்',       emoji: '🥔', price: 30,  mrp: 30,  stock: 0,  cat: 'Snacks' },
    { name: 'Maggi Noodles 70g',   nameTA: 'மேகி',               emoji: '🍜', price: 14,  mrp: 14,  stock: 150,cat: 'Snacks' },
    { name: 'KitKat 4F',           nameTA: 'கிட்கேட்',           emoji: '🍫', price: 30,  mrp: 30,  stock: 80, cat: 'Snacks' },
    { name: 'USB-C Charger 20W',   nameTA: null,                  emoji: '🔌', price: 399, mrp: 599, stock: 15, cat: 'Electronics' },
    { name: 'Earphones Wired',     nameTA: null,                  emoji: '🎧', price: 299, mrp: 499, stock: 12, cat: 'Electronics' },
    { name: 'Power Bank 10000mAh', nameTA: null,                  emoji: '🔋', price: 799, mrp: 1199,stock: 6,  cat: 'Electronics' },
    { name: 'LED Bulb 9W',         nameTA: 'LED பல்பு',           emoji: '💡', price: 120, mrp: 150, stock: 40, cat: 'Electronics' },
    { name: 'Ariel Detergent 1kg', nameTA: 'அரியல் 1கி',          emoji: '🧴', price: 380, mrp: 420, stock: 24, cat: 'Home Care' },
    { name: 'Vim Bar 200g',        nameTA: 'விம் 200கி',           emoji: '🧼', price: 22,  mrp: 25,  stock: 60, cat: 'Home Care' },
    { name: 'Harpic 500ml',        nameTA: 'ஹார்பிக் 500ml',      emoji: '🚽', price: 90,  mrp: 100, stock: 18, cat: 'Home Care' },
    { name: 'Colgate 200g',        nameTA: 'கோல்கேட் 200கி',      emoji: '🪥', price: 85,  mrp: 95,  stock: 45, cat: 'Pharma' },
    { name: 'Paracetamol 10s',     nameTA: 'பாராசிட்டமால்',        emoji: '💊', price: 25,  mrp: 30,  stock: 100,cat: 'Pharma' },
    { name: 'Band-Aid 10s',        nameTA: 'பேண்ட் எய்ட்',        emoji: '🩹', price: 40,  mrp: 50,  stock: 35, cat: 'Pharma' },
    { name: 'Dettol 500ml',        nameTA: 'டெட்டால் 500ml',       emoji: '🧪', price: 155, mrp: 180, stock: 22, cat: 'Pharma' },
    { name: 'Cotton T-Shirt M',    nameTA: 'டி-ஷர்ட்',             emoji: '👕', price: 299, mrp: 499, stock: 20, cat: 'Clothing' },
    { name: 'Kids Socks 3-pack',   nameTA: 'குழந்தை சாக்ஸ்',      emoji: '🧦', price: 99,  mrp: 149, stock: 30, cat: 'Clothing' },
    { name: 'Tomato 1kg',          nameTA: 'தக்காளி 1கி',           emoji: '🍅', price: 45,  mrp: 50,  stock: 30, cat: 'Vegetables' },
    { name: 'Onion 1kg',           nameTA: 'வெங்காயம் 1கி',        emoji: '🧅', price: 35,  mrp: 40,  stock: 50, cat: 'Vegetables' },
    { name: 'Potato 1kg',          nameTA: 'உருளைக்கிழங்கு 1கி',  emoji: '🥔', price: 30,  mrp: 35,  stock: 40, cat: 'Vegetables' },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { id: `${store.id}-${p.name}` },
      update: { stock: p.stock, price: p.price },
      create: {
        id: `${store.id}-${p.name}`,
        storeId: store.id,
        categoryId: catMap[p.cat],
        name: p.name,
        nameTA: p.nameTA,
        emoji: p.emoji,
        price: p.price,
        mrp: p.mrp,
        stock: p.stock,
        lowStockAt: p.stock <= 10 ? 5 : 10,
        unit: p.name.includes('kg') ? 'kg' : p.name.includes('L') || p.name.includes('ml') ? 'litre' : 'piece',
      },
    });
  }
  console.log(`Seeded ${products.length} products across ${cats.length} categories.`);

  // Demo customers
  const demoCustomers = [
    { phone: '+919876543210', name: 'Ravi Kumar',  lang: 'en', totalOrders: 12, totalSpent: 5840 },
    { phone: '+918765432109', name: 'Priya Murali', lang: 'ta', totalOrders: 7,  totalSpent: 3210 },
    { phone: '+917654321098', name: 'Suresh Anand', lang: 'en', totalOrders: 3,  totalSpent: 1450 },
    { phone: '+916543210987', name: 'Meena Pillai', lang: 'ta', totalOrders: 18, totalSpent: 8920 },
    { phone: '+915432109876', name: 'Karthi Subbu', lang: 'en', totalOrders: 2,  totalSpent: 680  },
  ];

  for (const c of demoCustomers) {
    await prisma.customer.upsert({
      where: { storeId_phone: { storeId: store.id, phone: c.phone } },
      update: {},
      create: { storeId: store.id, ...c, lastOrderAt: new Date(Date.now() - Math.random() * 7 * 864e5) },
    });
  }
  console.log(`Seeded ${demoCustomers.length} demo customers.`);
  console.log('\nSeed complete!');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
