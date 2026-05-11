'use client';
// src/components/dashboard/ActiveOffers.tsx
export default function ActiveOffers({ onNewOffer }: { onNewOffer: () => void }) {
  const offers = [
    { tag: 'Flash Sale',       title: '10% off all Rice brands',  sub: 'Valid today · 1,284 customers', color: '#1a7a4a', badge: 'LIVE' },
    { tag: 'Weekend Special',  title: 'Buy 2 Get 1 on Snacks',    sub: 'Sat–Sun · 892 sent',            color: '#e05a1a', badge: 'NEW'  },
    { tag: 'Loyalty Reward',   title: '₹50 cashback on ₹500+',    sub: 'For repeat customers',          color: '#185FA5', badge: 'ACTIVE'},
  ];
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-[#0d1f17]">Active offers</h3>
        <button onClick={onNewOffer} className="btn-primary text-xs py-1 px-3">+ New</button>
      </div>
      <div className="flex flex-col gap-2">
        {offers.map(o => (
          <div
            key={o.title}
            className="rounded-xl p-3 text-white relative overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform"
            style={{ background: o.color }}
          >
            <div className="text-[9px] font-bold uppercase tracking-wider opacity-80">{o.tag}</div>
            <div className="text-sm font-semibold mt-0.5">{o.title}</div>
            <div className="text-[11px] opacity-80">{o.sub}</div>
            <span className="absolute top-2 right-2 bg-white/20 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
              {o.badge}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
