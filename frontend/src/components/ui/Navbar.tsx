'use client';
// src/components/ui/Navbar.tsx
type View = 'dashboard' | 'whatsapp' | 'products' | 'analytics';

interface NavbarProps {
  activeView: View;
  onViewChange: (v: View) => void;
}

const tabs: { id: View; label: string; icon: string }[] = [
  { id: 'dashboard',  label: 'Dashboard',  icon: '📊' },
  { id: 'whatsapp',   label: 'WhatsApp',   icon: '💬' },
  { id: 'products',   label: 'Products',   icon: '🛍️' },
  { id: 'analytics',  label: 'Analytics',  icon: '📈' },
];

export default function Navbar({ activeView, onViewChange }: NavbarProps) {
  return (
    <nav className="bg-white/90 backdrop-blur border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-[#1a7a4a] rounded-lg flex items-center justify-center text-white text-sm font-bold">
            SR
          </div>
          <div>
            <div className="text-sm font-semibold text-[#0d1f17] leading-none">SR Department Store</div>
            <div className="text-[10px] text-gray-400 leading-none mt-0.5">Admin Dashboard</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-0.5 bg-[#f5f9f6] border border-gray-100 rounded-lg p-0.5">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => onViewChange(t.id)}
              className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${
                activeView === t.id
                  ? 'bg-white text-[#1a7a4a] shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Right */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-[#eaf3de] border border-[#c0dd97] rounded-full px-3 py-1 text-xs font-medium text-[#27500a]">
            <span className="w-1.5 h-1.5 bg-[#22a85f] rounded-full animate-pulse" />
            AI Active
          </div>
          <div className="relative cursor-pointer">
            <span className="text-lg">🔔</span>
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-500 rounded-full" />
          </div>
          <div className="w-8 h-8 bg-[#1a7a4a] rounded-full flex items-center justify-center text-white text-xs font-semibold cursor-pointer">
            SR
          </div>
        </div>
      </div>
    </nav>
  );
}
