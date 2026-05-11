'use client';
// src/components/dashboard/OrdersTable.tsx
import { useState, useEffect } from 'react';
import { getOrders, updateOrderStatus } from '@/lib/api';

const STATUS_PILL: Record<string, string> = {
  DELIVERED:        'pill-green',
  OUT_FOR_DELIVERY: 'pill-orange',
  PACKING:          'pill-blue',
  CONFIRMED:        'pill-blue',
  PENDING:          'pill-gray',
  CANCELLED:        'pill-red',
};

const STATUS_LABEL: Record<string, string> = {
  DELIVERED:        '✓ Delivered',
  OUT_FOR_DELIVERY: '🚚 Out for delivery',
  PACKING:          '📦 Packing',
  CONFIRMED:        '✅ Confirmed',
  PENDING:          '⏳ Pending',
  CANCELLED:        '❌ Cancelled',
};

const NEXT_STATUS: Record<string, string> = {
  CONFIRMED: 'PACKING',
  PACKING: 'OUT_FOR_DELIVERY',
  OUT_FOR_DELIVERY: 'DELIVERED',
};

export default function OrdersTable() {
  const [orders, setOrders] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    getOrders({ limit: '8' })
      .then(d => setOrders(d.data || []))
      .catch(() => setOrders(DEMO_ORDERS))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const advance = async (orderId: string, currentStatus: string) => {
    const next = NEXT_STATUS[currentStatus];
    if (!next) return;
    await updateOrderStatus(orderId, next).catch(console.error);
    load();
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-[#0d1f17]">Recent orders</h3>
        <span className="text-[10px] text-[#1a7a4a] bg-[#eaf3de] border border-[#c0dd97] rounded-full px-2 py-0.5 font-medium">
          {orders.length} shown
        </span>
      </div>
      {loading ? (
        <div className="text-center py-8 text-sm text-gray-400">Loading...</div>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-50">
              {['Customer', 'Items', 'Amount', 'Status', 'Time', ''].map(h => (
                <th key={h} className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wide pb-2 pr-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.map((o: Record<string, unknown>) => {
              const customer = o.customer as Record<string, string> | undefined;
              const items = o.items as Record<string, unknown>[] | undefined;
              const status = o.status as string;
              const createdAt = o.createdAt as string;
              return (
                <tr key={o.id as string} className="border-b border-gray-50 hover:bg-[#f5f9f6] group">
                  <td className="py-2.5 pr-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-semibold flex-shrink-0"
                        style={{ background: '#1a7a4a' }}
                      >
                        {(customer?.name || 'CU').slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-medium text-[#0d1f17] text-xs">{customer?.name || 'Customer'}</div>
                        <div className="text-[10px] text-gray-400">{customer?.phone || ''}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 pr-3 text-xs text-gray-500 max-w-[120px] truncate">
                    {items?.map((i: Record<string, unknown>) => i.name as string).join(', ') || '—'}
                  </td>
                  <td className="py-2.5 pr-3 text-xs font-medium text-[#0d1f17]">₹{Number(o.total || 0).toLocaleString('en-IN')}</td>
                  <td className="py-2.5 pr-3">
                    <span className={STATUS_PILL[status] || 'pill-gray'}>
                      {STATUS_LABEL[status] || status}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-[10px] text-gray-400">
                    {createdAt ? new Date(createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '—'}
                  </td>
                  <td className="py-2.5">
                    {NEXT_STATUS[status] && (
                      <button
                        onClick={() => advance(o.id as string, status)}
                        className="text-[10px] text-[#1a7a4a] border border-[#c0dd97] bg-[#eaf3de] rounded px-2 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        Advance →
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

const DEMO_ORDERS = [
  { id: '1', customer: { name: 'Ravi Kumar',  phone: '+91 98765 43210' }, items: [{ name: 'Rice 5kg' }, { name: 'Milk' }], total: 480, status: 'DELIVERED',        createdAt: new Date().toISOString() },
  { id: '2', customer: { name: 'Priya Murali', phone: '+91 87654 32109' }, items: [{ name: 'Atta 10kg' }, { name: 'Dal' }], total: 960, status: 'OUT_FOR_DELIVERY', createdAt: new Date().toISOString() },
  { id: '3', customer: { name: 'Suresh Anand', phone: '+91 76543 21098' }, items: [{ name: 'Vegetables' }],                total: 320, status: 'PACKING',           createdAt: new Date().toISOString() },
  { id: '4', customer: { name: 'Meena Pillai', phone: '+91 65432 10987' }, items: [{ name: 'Detergent' }],                total: 215, status: 'DELIVERED',         createdAt: new Date().toISOString() },
  { id: '5', customer: { name: 'Karthi Subbu', phone: '+91 54321 09876' }, items: [{ name: 'Biscuits' }, { name: 'Chips' }], total: 180, status: 'PENDING',        createdAt: new Date().toISOString() },
];
