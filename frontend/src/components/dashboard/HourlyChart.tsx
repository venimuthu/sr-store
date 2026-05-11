'use client';
// src/components/dashboard/HourlyChart.tsx
import { useEffect, useState } from 'react';
import { getHourlyOrders } from '@/lib/api';

export function HourlyChart() {
  const [data, setData] = useState<{ hour: number; orders: number }[]>([]);
  useEffect(() => {
    getHourlyOrders().then(setData).catch(() =>
      setData([1,3,7,11,9,7,5,4,6,8,6,3].map((orders, i) => ({ hour: i + 8, orders })))
    );
  }, []);
  const max = Math.max(...data.map(d => d.orders), 1);
  return (
    <div className="card">
      <h3 className="text-sm font-medium text-[#0d1f17] mb-3">Orders by hour</h3>
      <div className="flex items-end gap-1 h-16">
        {data.map(d => (
          <div key={d.hour} className="flex-1 flex flex-col items-center gap-1">
            <div className="w-full bg-[#eaf3de] rounded-t relative" style={{ height: '100%' }}>
              <div
                className="absolute bottom-0 left-0 right-0 bg-[#1a7a4a] rounded-t transition-all duration-500"
                style={{ height: `${(d.orders / max) * 100}%` }}
              />
            </div>
            <span className="text-[9px] text-gray-400">{d.hour}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default HourlyChart;
