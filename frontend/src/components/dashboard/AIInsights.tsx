'use client';
// src/components/dashboard/AIInsights.tsx
export default function AIInsights() {
  const insights = [
    { icon: '📈', text: 'Rice demand up 23% — consider restocking. Current stock lasts ~2 days.' },
    { icon: '🎯', text: 'Peak ordering time is 10–11 AM. Schedule offers 30 min before.' },
    { icon: '🔄', text: '38 customers due for reorder reminder today based on purchase history.' },
  ];
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-[#0d1f17]">🤖 AI Insights</h3>
        <span className="text-[10px] text-[#1a7a4a] font-medium">Live</span>
      </div>
      <div className="flex flex-col gap-3">
        {insights.map((ins, i) => (
          <div key={i} className="flex gap-2.5 items-start">
            <span className="text-base flex-shrink-0">{ins.icon}</span>
            <p className="text-xs text-gray-500 leading-relaxed">{ins.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
