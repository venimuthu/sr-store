'use client';
// src/app/products/page.tsx
import { useState, useEffect } from 'react';
import { getProducts, getCategories, updateStock } from '@/lib/api';

type Product = { id: string; name: string; emoji: string; price: number; stock: number; lowStockAt: number; category?: { name: string } };

const DEMO: Product[] = [
  { id:'1', name:'Ponni Rice 5kg',   emoji:'🌾', price:285, stock:48, lowStockAt:10, category:{name:'Groceries'} },
  { id:'2', name:'Aavin Milk 1L',    emoji:'🥛', price:62,  stock:120,lowStockAt:20, category:{name:'Dairy'} },
  { id:'3', name:'Idhayam Oil 1L',   emoji:'🫙', price:195, stock:8,  lowStockAt:10, category:{name:'Groceries'} },
  { id:'4', name:'Toor Dal 1kg',     emoji:'🫘', price:145, stock:32, lowStockAt:10, category:{name:'Groceries'} },
  { id:'5', name:'Britannia Biscuit',emoji:'🍪', price:40,  stock:200,lowStockAt:20, category:{name:'Snacks'} },
  { id:'6', name:'USB-C Charger',    emoji:'🔌', price:399, stock:15, lowStockAt:5,  category:{name:'Electronics'} },
  { id:'7', name:'Ariel Detergent',  emoji:'🧴', price:380, stock:24, lowStockAt:10, category:{name:'Home Care'} },
  { id:'8', name:'Colgate 200g',     emoji:'🪥', price:85,  stock:45, lowStockAt:10, category:{name:'Pharma'} },
  { id:'9', name:'Lays Chips',       emoji:'🥔', price:30,  stock:0,  lowStockAt:10, category:{name:'Snacks'} },
  { id:'10',name:'Cotton T-Shirt',   emoji:'👕', price:299, stock:20, lowStockAt:5,  category:{name:'Clothing'} },
  { id:'11',name:'Tomato 1kg',       emoji:'🍅', price:45,  stock:30, lowStockAt:10, category:{name:'Vegetables'} },
  { id:'12',name:'Sugar 1kg',        emoji:'🧂', price:48,  stock:5,  lowStockAt:10, category:{name:'Groceries'} },
];

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>(DEMO);
  const [search, setSearch]     = useState('');
  const [cat, setCat]           = useState('All');

  useEffect(() => {
    getProducts().then(d => { if (d.data?.length) setProducts(d.data); }).catch(() => {});
  }, []);

  const cats = ['All', ...Array.from(new Set(products.map(p => p.category?.name || 'Other')))];
  const filtered = products.filter(p =>
    (cat === 'All' || p.category?.name === cat) &&
    (!search || p.name.toLowerCase().includes(search.toLowerCase()))
  );

  const stockStatus = (p: Product) => {
    if (p.stock === 0) return { label: 'Out of stock', cls: 'pill-red' };
    if (p.stock <= p.lowStockAt) return { label: `Low (${p.stock})`, cls: 'pill-orange' };
    return { label: `In stock (${p.stock})`, cls: 'pill-green' };
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl text-[#0d1f17]">Product Inventory</h1>
          <p className="text-sm text-gray-400 mt-0.5">{products.length} products · {products.filter(p=>p.stock<=p.lowStockAt&&p.stock>0).length} low stock · {products.filter(p=>p.stock===0).length} out of stock</p>
        </div>
        <div className="flex gap-2">
          <input className="border border-gray-100 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1a7a4a] w-48" placeholder="🔍 Search products..." value={search} onChange={e=>setSearch(e.target.value)} />
          <button className="btn-primary">+ Add Product</button>
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 flex-wrap mb-5">
        {cats.map(c => (
          <button key={c} onClick={()=>setCat(c)} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${cat===c ? 'bg-[#1a7a4a] text-white border-[#1a7a4a]' : 'bg-white text-gray-500 border-gray-100 hover:border-[#c0dd97]'}`}>
            {c}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        {filtered.map(p => {
          const st = stockStatus(p);
          return (
            <div key={p.id} className="card hover:-translate-y-1 transition-transform cursor-pointer group">
              <div className="h-24 flex items-center justify-center text-5xl bg-[#eaf3de] rounded-lg mb-3">{p.emoji}</div>
              <div className="text-xs font-medium text-[#0d1f17] mb-0.5 truncate">{p.name}</div>
              <div className="text-[10px] text-gray-400 mb-2">{p.category?.name}</div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#1a7a4a]">₹{p.price}</span>
                <span className={`${st.cls} text-[9px]`}>{st.label}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
