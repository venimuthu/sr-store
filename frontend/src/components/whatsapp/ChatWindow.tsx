'use client';
// src/components/whatsapp/ChatWindow.tsx
// Full WhatsApp-style chat UI with AI ordering flow
import { useState, useRef, useEffect } from 'react';

type Message = { role: 'in' | 'out'; text: string; time: string; type?: string };

const CUSTOMERS = [
  { id: '1', name: 'Ravi Kumar',   initials: 'RK', color: '#1a7a4a', preview: 'Thank you! ✓',           unread: 0 },
  { id: '2', name: 'Priya Murali', initials: 'PM', color: '#185FA5', preview: 'I need rice and milk 🙏', unread: 2 },
  { id: '3', name: 'Suresh Anand', initials: 'SA', color: '#993C1D', preview: 'When will it arrive?',   unread: 0 },
  { id: '4', name: 'Meena Pillai', initials: 'MP', color: '#534AB7', preview: 'What are today offers?', unread: 1 },
];

function getTime() { return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }); }

function aiReply(text: string, cart: { name: string; price: number; qty: number }[]): string {
  const t = text.toLowerCase();
  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  if (t.includes('rice') || t.includes('அரிசி')) return 'Great! Here are our rice options:\n\n🌾 Ponni Rice 5kg — ₹285 (10% off today!)\n🌾 Seeraga Samba 5kg — ₹320\n\nWhich would you like to add?';
  if (t.includes('milk') || t.includes('பால்')) return '🥛 Available milk:\n\nAavin Milk 1L — ₹62 ✅\nAavin Milk 500ml — ₹32 ✅\n\nHow many would you like?';
  if (t.includes('offer') || t.includes('sale') || t.includes('சலுகை')) return '🔥 Today\'s Offers:\n\n🌾 10% off Rice\n🎁 Buy 2 Get 1 on Snacks\n💰 ₹50 cashback on ₹500+\n\nWould you like to order?';
  if (t.includes('track') || t.includes('order')) return '📦 Your order #SR-2839 is:\n🚚 Out for delivery\nETA: 2:00 – 3:00 PM';
  if (t.includes('checkout') || t.includes('confirm') || t.includes('yes') && cart.length) return cart.length ? `✅ Order Confirmed! #SR-${Math.floor(Math.random()*1000+2800)}\n\n${cart.map(i=>`${i.name} ×${i.qty}`).join('\n')}\n\n💰 Total: ₹${cartTotal}\n🚚 Delivery in 2–3 hours 🙏` : 'Your cart is empty! What would you like to order?';
  if (t.includes('hello') || t.includes('hi') || t.includes('வணக்கம்')) return 'Hello! 👋 Welcome to SR Department Store!\n\nI can help you:\n🛒 Place an order\n📦 Track delivery\n🏷️ See today\'s offers\n🔄 Reorder past items\n\nWhat would you like today?';
  return `I can help you with "${text}"!\n\nWould you like to:\n1️⃣ Place a new order\n2️⃣ Check availability\n3️⃣ See today's offers`;
}

export default function ChatWindow() {
  const [activeCustomer, setActiveCustomer] = useState(CUSTOMERS[0]);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'in',  text: 'Hello! I need rice and milk 🙏', time: '9:05 AM' },
    { role: 'out', text: 'Hello Ravi ji! 👋 I can help you right away!\n\nChecking inventory...', time: '9:05 AM' },
    { role: 'in',  text: 'Ponni Rice 5kg and 2 Aavin Milk please', time: '9:06 AM' },
    { role: 'out', text: '✅ Added to cart!\n\n🌾 Ponni Rice 5kg × 1 — ₹285\n🥛 Aavin Milk 1L × 2 — ₹124\n\nTotal: ₹409\n\nShall I confirm the order?', time: '9:07 AM' },
    { role: 'in',  text: 'Yes confirm!', time: '9:08 AM' },
    { role: 'out', text: '✅ Order Confirmed! #SR-2847\n\n🚚 Delivery in 2–3 hours\n💳 ₹409 — Cash on Delivery\n\nThank you! 🙏', time: '9:08 AM' },
  ]);
  const [input, setInput]     = useState('');
  const [typing, setTyping]   = useState(false);
  const [lang, setLang]       = useState<'en' | 'ta'>('en');
  const [cart, setCart]       = useState<{ name: string; price: number; qty: number }[]>([]);
  const msgsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (msgsRef.current) msgsRef.current.scrollTop = msgsRef.current.scrollHeight;
  }, [messages, typing]);

  const send = () => {
    const text = input.trim();
    if (!text) return;
    setInput('');
    const userMsg: Message = { role: 'in', text, time: getTime() };
    setMessages(prev => [...prev, userMsg]);
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      const reply = aiReply(text, cart);
      setMessages(prev => [...prev, { role: 'out', text: reply, time: getTime() }]);
    }, 1200);
  };

  const QR = lang === 'ta'
    ? ['🛒 புதிய ஆர்டர்', '📦 கண்காணி', '🏷️ சலுகைகள்', '🔄 மீண்டும்']
    : ['🛒 New order', '📦 Track order', '🏷️ Offers', '🔄 Reorder'];

  return (
    <div className="flex h-full border border-gray-100 rounded-xl overflow-hidden bg-white">
      {/* Sidebar */}
      <div className="w-64 border-r border-gray-100 flex flex-col flex-shrink-0">
        <div className="p-3 border-b border-gray-100">
          <div className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-1.5 text-xs text-gray-400">🔍 Search customers...</div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {CUSTOMERS.map(c => (
            <div
              key={c.id}
              onClick={() => setActiveCustomer(c)}
              className={`flex items-center gap-2.5 px-3 py-2.5 cursor-pointer border-b border-gray-50 hover:bg-gray-50 ${activeCustomer.id === c.id ? 'bg-[#eaf3de]' : ''}`}
            >
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0" style={{ background: c.color }}>{c.initials}</div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium text-[#0d1f17]">{c.name}</div>
                <div className="text-[10px] text-gray-400 truncate">{c.preview}</div>
              </div>
              {c.unread > 0 && (
                <div className="w-4 h-4 bg-[#1a7a4a] rounded-full flex items-center justify-center text-white text-[9px] font-bold">{c.unread}</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col" style={{ backgroundImage: "repeating-linear-gradient(45deg,rgba(0,0,0,.012) 0,rgba(0,0,0,.012) 1px,transparent 0,transparent 50%)", backgroundSize: '20px 20px', backgroundColor: '#e9ddd0' }}>
        {/* Header */}
        <div className="bg-white border-b border-gray-100 px-4 py-2.5 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold" style={{ background: activeCustomer.color }}>{activeCustomer.initials}</div>
          <div>
            <div className="text-sm font-medium text-[#0d1f17]">{activeCustomer.name}</div>
            <div className="text-[10px] text-[#22a85f]">🟢 Online · AI active</div>
          </div>
          <div className="ml-auto flex gap-1">
            <div className="flex gap-1 bg-gray-50 border border-gray-100 rounded-md p-0.5">
              {(['en', 'ta'] as const).map(l => (
                <button key={l} onClick={() => setLang(l)} className={`px-2 py-0.5 rounded text-[10px] font-medium transition-all ${lang === l ? 'bg-white text-[#1a7a4a] shadow-sm' : 'text-gray-400'}`}>
                  {l === 'en' ? 'EN' : 'தமிழ்'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Messages */}
        <div ref={msgsRef} className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-2">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'out' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-xl px-3 py-2 text-sm ${m.role === 'out' ? 'bg-[#d9fdd3] text-[#0d1f17] rounded-br-sm' : 'bg-white text-[#0d1f17] rounded-bl-sm'}`}>
                <div className="whitespace-pre-line leading-relaxed">{m.text}</div>
                <div className={`text-[10px] mt-1 text-right ${m.role === 'out' ? 'text-[#5a9a6a]' : 'text-gray-400'}`}>
                  {m.time} {m.role === 'out' && '✓✓'}
                </div>
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex justify-start">
              <div className="bg-white rounded-xl rounded-bl-sm px-3 py-2.5 flex gap-1 items-center">
                {[0, 1, 2].map(i => (
                  <div key={i} className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Quick replies */}
        <div className="flex gap-1.5 flex-wrap px-3 py-2 bg-white/30">
          {QR.map(q => (
            <button key={q} onClick={() => { setInput(q); setTimeout(send, 100); }}
              className="text-[10px] font-medium text-[#27500a] bg-white border border-[#c0dd97] rounded-full px-3 py-1 hover:bg-[#1a7a4a] hover:text-white hover:border-[#1a7a4a] transition-all">
              {q}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="bg-white border-t border-gray-100 px-3 py-2 flex items-center gap-2">
          <button className="text-gray-400 text-lg p-1">📎</button>
          <button className="text-gray-400 text-lg p-1">🎤</button>
          <input
            className="flex-1 bg-gray-50 border border-gray-100 rounded-2xl px-4 py-2 text-sm outline-none focus:border-[#1a7a4a] transition-colors"
            placeholder={lang === 'ta' ? 'செய்தி தட்டச்சு செய்யவும்...' : 'Type a message...'}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
          />
          <button onClick={send} className="w-9 h-9 bg-[#1a7a4a] rounded-full flex items-center justify-center text-white hover:bg-[#22a85f] transition-colors flex-shrink-0">
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}
