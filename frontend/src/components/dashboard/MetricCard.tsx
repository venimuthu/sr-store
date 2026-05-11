// src/components/dashboard/MetricCard.tsx
interface MetricCardProps {
  label: string;
  value: string | number;
  sub: string;
  accent?: 'green' | 'orange' | 'blue' | 'yellow';
  down?: boolean;
}

const accentColors: Record<string, string> = {
  green:  'bg-[#1a7a4a]',
  orange: 'bg-[#e05a1a]',
  blue:   'bg-[#185FA5]',
  yellow: 'bg-[#ba7517]',
};

export default function MetricCard({ label, value, sub, accent = 'green', down = false }: MetricCardProps) {
  return (
    <div className="card relative overflow-hidden cursor-pointer hover:-translate-y-0.5 transition-transform">
      <div className={`absolute top-0 left-0 right-0 h-0.5 ${accentColors[accent]}`} />
      <div className="text-[10px] text-gray-400 font-medium uppercase tracking-wider mb-2">{label}</div>
      <div className="text-2xl font-semibold text-[#0d1f17] leading-none mb-1.5">{value}</div>
      <div className={`text-[11px] font-medium ${down ? 'text-red-500' : 'text-[#3B6D11]'}`}>{sub}</div>
    </div>
  );
}
