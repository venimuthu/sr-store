'use client';
// src/components/dashboard/TopProducts.tsx
const TOP = [
  { rank: 1, emoji: '🌾', name: 'Ponni Rice 5kg',  cat: 'Groceries', sold: 142 },
  { rank: 2, emoji: '🥛', name: 'Aavin Milk 1L',   cat: 'Dairy',     sold: 98  },
  { rank: 3, emoji: '🫙', name: 'Idhayam Oil 1L',  cat: 'Groceries', sold: 76  },
  { rank: 4, emoji: '🫘', name: 'Toor Dal 1kg',    cat: 'Pulses',    sold: 64  },
  { rank: 5, emoji: '🧴', name: 'Ariel Detergent', cat: 'Home Care', sold: 51  },
];
export default function TopProducts() {
  return (
    <div className="card">
      <h3 className="text-sm font-medium text-[#0d1f17] mb-4">Top products this week</h3>
      <div className="flex flex-col gap-2.5">
        {TOP.map(p => (
          <div key={p.rank} className="flex items-center gap-2.5 border-b border-gray-50 pb-2.5 last:border-0 last:pb-0">
            <span className="text-xs font-bold text-gray-300 w-4">#{p.rank}</span>
            <span className="text-2xl">{p.emoji}</span>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium text-[#0d1f17] truncate">{p.name}</div>
              <div className="text-[10px] text-gray-400">{p.cat}</div>
            </div>
            <div className="text-xs font-semibold text-[#1a7a4a]">{p.sold} sold</div>
          </div>
        ))}
      </div>
    </div>
  );
}
