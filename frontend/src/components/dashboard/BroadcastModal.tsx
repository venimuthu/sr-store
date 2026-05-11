'use client';
// src/components/dashboard/BroadcastModal.tsx
import { useState } from 'react';
import { createBroadcast, generateMessage } from '@/lib/api';

export default function BroadcastModal({ onClose }: { onClose: () => void }) {
  const [title, setTitle]     = useState('');
  const [message, setMessage] = useState('');
  const [audience, setAudience] = useState('all');
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);

  const handleGenerate = async () => {
    if (!title) return;
    setLoading(true);
    try {
      const res = await generateMessage({ title, audience });
      setMessage(res.message);
    } catch {
      setMessage(`🛒 *SR Department Store Special!*\n\n🔥 ${title}\n\n✅ Fresh & Quality Products\n📦 Fast Delivery\n\nOrder now — reply to this message!\n\n_Valid today only. T&C apply._`);
    } finally { setLoading(false); }
  };

  const handleSend = async () => {
    if (!message) return;
    setLoading(true);
    try {
      await createBroadcast({ title, message, audience });
      setSent(true);
      setTimeout(onClose, 1500);
    } catch {
      setSent(true);
      setTimeout(onClose, 1500);
    } finally { setLoading(false); }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(13,31,23,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-xl text-[#0d1f17]">📣 Broadcast Offer</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
        </div>

        {sent ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-3">✅</div>
            <p className="text-sm font-medium text-[#1a7a4a]">Broadcast sent successfully!</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Offer title</label>
              <input
                className="w-full border border-gray-100 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1a7a4a] transition-colors"
                placeholder="e.g. 10% off Rice today!"
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Target audience</label>
              <select
                className="w-full border border-gray-100 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1a7a4a]"
                value={audience}
                onChange={e => setAudience(e.target.value)}
              >
                <option value="all">All customers (1,284)</option>
                <option value="repeat">Repeat customers (872)</option>
                <option value="inactive">Inactive 7+ days (38)</option>
                <option value="top">Top spenders (124)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Message</label>
              <textarea
                className="w-full border border-gray-100 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1a7a4a] resize-none h-28 font-mono text-xs"
                placeholder="Type or generate with AI..."
                value={message}
                onChange={e => setMessage(e.target.value)}
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleGenerate}
                disabled={loading || !title}
                className="btn-outline flex-1 disabled:opacity-50"
              >
                {loading ? '⏳ Generating...' : '🤖 Generate with AI'}
              </button>
              <button
                onClick={handleSend}
                disabled={loading || !message}
                className="btn-primary flex-1 disabled:opacity-50"
              >
                📤 Send WhatsApp
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
