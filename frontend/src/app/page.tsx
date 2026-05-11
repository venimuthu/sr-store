'use client';
// src/app/page.tsx — Main Dashboard
import { useState, useEffect } from 'react';
import Navbar from '@/components/ui/Navbar';
import MetricCard from '@/components/dashboard/MetricCard';
import OrdersTable from '@/components/dashboard/OrdersTable';
import HourlyChart from '@/components/dashboard/HourlyChart';
import AIInsights from '@/components/dashboard/AIInsights';
import TopProducts from '@/components/dashboard/TopProducts';
import ActiveOffers from '@/components/dashboard/ActiveOffers';
import BroadcastModal from '@/components/dashboard/BroadcastModal';
import { getAnalyticsSummary } from '@/lib/api';

export default function Dashboard() {
  const [view, setView] = useState<'dashboard' | 'whatsapp' | 'products' | 'analytics'>('dashboard');
  const [showBroadcast, setShowBroadcast] = useState(false);
  const [summary, setSummary] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    getAnalyticsSummary().then(setSummary).catch(console.error);
    const interval = setInterval(() => {
      getAnalyticsSummary().then(setSummary).catch(console.error);
    }, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const today = summary?.today as Record<string, number> | undefined;

  return (
    <div className="min-h-screen bg-[#f5f9f6]">
      <Navbar activeView={view} onViewChange={setView} />

      {view === 'dashboard' && (
        <main className="max-w-7xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="font-serif text-3xl text-[#0d1f17]">
                Good morning, <span className="text-[#1a7a4a]">SR Store</span> 👋
              </h1>
              <p className="text-sm text-gray-400 mt-1">
                {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · Tambaram, Tamil Nadu
              </p>
            </div>
            <div className="flex gap-3">
              <button className="btn-outline" onClick={() => setView('whatsapp')}>
                💬 View Chat
              </button>
              <button className="btn-primary" onClick={() => setShowBroadcast(true)}>
                📣 Broadcast Offer
              </button>
            </div>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <MetricCard label="Today's orders"      value={today?.orders ?? '—'}    sub="↑ 12% vs yesterday" accent="green" />
            <MetricCard label="Revenue"             value={`₹${(today?.revenue ?? 0).toLocaleString('en-IN')}`} sub="↑ 8% today" accent="orange" />
            <MetricCard label="AI-assisted carts"   value={today?.aiAssisted ?? '—'} sub="Smart ordering" accent="blue" />
            <MetricCard label="Pending delivery"    value={today?.pending ?? '—'}    sub="3 delayed" accent="yellow" down />
          </div>

          {/* Main grid */}
          <div className="grid grid-cols-3 gap-5 mb-5">
            <div className="col-span-2">
              <OrdersTable />
            </div>
            <div className="flex flex-col gap-5">
              <HourlyChart />
              <AIInsights />
            </div>
          </div>

          {/* Bottom grid */}
          <div className="grid grid-cols-3 gap-5">
            <TopProducts />
            <ActiveOffers onNewOffer={() => setShowBroadcast(true)} />
            <div className="card flex flex-col gap-3">
              <h3 className="text-sm font-medium text-gray-500">Quick actions</h3>
              {[
                { icon: '💬', label: 'Reply to messages',    action: () => setView('whatsapp') },
                { icon: '📣', label: 'Send broadcast',       action: () => setShowBroadcast(true) },
                { icon: '➕', label: 'Add product',          action: () => setView('products') },
                { icon: '📊', label: 'View analytics',       action: () => setView('analytics') },
              ].map(btn => (
                <button
                  key={btn.label}
                  onClick={btn.action}
                  className="btn-outline text-left w-full flex items-center gap-2"
                >
                  <span>{btn.icon}</span> {btn.label}
                </button>
              ))}
              <div className="mt-2 bg-[#eaf3de] border border-[#c0dd97] rounded-xl p-3">
                <div className="text-xs font-semibold text-[#1a7a4a] mb-1">🤖 AI Reorder Reminder</div>
                <div className="text-xs text-gray-600 mb-3">38 customers inactive 7+ days</div>
                <button className="btn-primary w-full text-xs py-1.5">Send Smart Reminders</button>
              </div>
            </div>
          </div>
        </main>
      )}

      {view === 'whatsapp' && (
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="card h-[calc(100vh-160px)] flex items-center justify-center text-gray-400">
            <div className="text-center">
              <div className="text-4xl mb-3">💬</div>
              <p className="text-sm">WhatsApp Chat interface renders here</p>
              <p className="text-xs mt-1">See WhatsApp component in /components/whatsapp/</p>
            </div>
          </div>
        </div>
      )}

      {view === 'products' && (
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="card h-64 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <div className="text-4xl mb-3">🛍️</div>
              <p className="text-sm">Products page — see /app/products/page.tsx</p>
            </div>
          </div>
        </div>
      )}

      {view === 'analytics' && (
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="card h-64 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <div className="text-4xl mb-3">📈</div>
              <p className="text-sm">Analytics page — see /app/analytics/page.tsx</p>
            </div>
          </div>
        </div>
      )}

      {showBroadcast && (
        <BroadcastModal onClose={() => setShowBroadcast(false)} />
      )}
    </div>
  );
}
