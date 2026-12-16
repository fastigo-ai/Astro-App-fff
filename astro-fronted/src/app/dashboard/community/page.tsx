'use client';

import React, { useState, useEffect } from 'react';
import { PhoneCall, Star, Megaphone, Trash2, Send, CheckCircle2 } from 'lucide-react';
import Header from '@/components/Header';
import { api } from '@/lib/api';

type SubTab = 'callbacks' | 'reviews' | 'broadcasts';

export default function CommunityPage() {
  const [activeTab, setActiveTab] = useState<SubTab>('callbacks');
  const [callbacks, setCallbacks] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [broadcasts, setBroadcasts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [bTitle, setBTitle] = useState('');
  const [bMessage, setBMessage] = useState('');
  const [bType, setBType] = useState('system');
  const [sending, setSending] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (activeTab === 'callbacks') {
        const res = await api.getContactInquiries();
        setCallbacks(res.data || []);
      } else if (activeTab === 'reviews') {
        const res = await api.getReviews();
        setReviews(res.data || []);
      } else {
        const res = await api.getBroadcasts();
        setBroadcasts(res.data || []);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load community data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const handleStatusChange = async (id: string, status: 'pending' | 'contacted' | 'resolved') => {
    if (busyId) return;
    try {
      setBusyId(id);
      setError(null);
      await api.updateContactStatus(id, status);
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to update status');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (busyId || !confirm('Remove this review?')) return;
    try {
      setBusyId(id);
      setError(null);
      await api.deleteReview(id);
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to delete review');
    } finally {
      setBusyId(null);
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bTitle.trim() || !bMessage.trim() || sending) return;
    setSending(true);
    setError(null);
    try {
      await api.createBroadcast({
        title: bTitle.trim(),
        message: bMessage.trim(),
        type: bType,
      });
      setBTitle('');
      setBMessage('');
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to send announcement');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex-1 pb-16">
      <Header
        title="Community, Callbacks & Alerts"
        subtitle="Manage mother callback requests, moderate community reviews, and send in-app announcements."
      />

      <div className="p-8 max-w-7xl mx-auto space-y-6">
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between">
            <span className="font-semibold">{error}</span>
            <button onClick={loadData} className="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold">
              Retry
            </button>
          </div>
        )}
        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
          <button
            onClick={() => setActiveTab('callbacks')}
            className={`inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'callbacks' ? 'bg-saffron-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <PhoneCall className="w-4 h-4 mr-2" /> Callback Inquiries
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'reviews' ? 'bg-saffron-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Star className="w-4 h-4 mr-2" /> User Reviews
          </button>
          <button
            onClick={() => setActiveTab('broadcasts')}
            className={`inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'broadcasts' ? 'bg-saffron-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Megaphone className="w-4 h-4 mr-2" /> Broadcast Announcements
          </button>
        </div>

        {activeTab === 'callbacks' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-10 text-center text-slate-500 text-sm">Loading callback requests...</div>
            ) : callbacks.length === 0 ? (
              <div className="p-10 text-center text-slate-500 text-sm">No callback requests yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
                      <th className="py-3.5 px-5">Mother / Phone</th>
                      <th className="py-3.5 px-5">Message</th>
                      <th className="py-3.5 px-5">Status</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {callbacks.map((c) => (
                      <tr key={c.id || c._id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-5">
                          <div className="font-semibold text-slate-900">{c.name || 'Mother'}</div>
                          <div className="text-xs text-slate-500">{c.phone}</div>
                        </td>
                        <td className="py-3.5 px-5 text-slate-700 text-xs max-w-md">{c.message}</td>
                        <td className="py-3.5 px-5">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
                              c.status === 'resolved'
                                ? 'bg-emerald-50 text-emerald-700'
                                : c.status === 'contacted'
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {(c.status || 'pending').toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right space-x-2">
                          <button
                            onClick={() => handleStatusChange(c.id, 'contacted')}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100"
                          >
                            Contacted
                          </button>
                          <button
                            onClick={() => handleStatusChange(c.id, 'resolved')}
                            className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Resolve
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-10 text-center text-slate-500 text-sm">Loading reviews...</div>
            ) : reviews.length === 0 ? (
              <div className="p-10 text-center text-slate-500 text-sm">No reviews found.</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {reviews.map((r) => (
                  <div key={r.id || r._id} className="p-5 flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{r.name}</span>
                        <span className="text-xs text-slate-500">• {r.month}</span>
                        <span className="text-xs font-bold text-amber-600">★ {r.rating}.0</span>
                      </div>
                      <p className="text-sm text-slate-600 mt-1">"{r.text}"</p>
                    </div>
                    <button
                      onClick={() => handleDeleteReview(r.id)}
                      className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700"
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" /> Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'broadcasts' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form onSubmit={handleSendBroadcast} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 text-base">Send New In-App Announcement</h3>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={bTitle}
                  onChange={(e) => setBTitle(e.target.value)}
                  placeholder="e.g. Live Garbh Sanskar Session Today!"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Type</label>
                <select
                  value={bType}
                  onChange={(e) => setBType(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                >
                  <option value="system">🔔 System Update</option>
                  <option value="live">🔴 Live Class Alert</option>
                  <option value="content">🎧 New Content</option>
                  <option value="tip">💡 Daily Tip</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Message</label>
                <textarea
                  rows={3}
                  required
                  value={bMessage}
                  onChange={(e) => setBMessage(e.target.value)}
                  placeholder="Write your announcement for expecting mothers..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center px-5 py-2.5 rounded-xl text-xs font-bold bg-saffron-600 hover:bg-saffron-700 text-white disabled:opacity-60"
              >
                <Send className="w-4 h-4 mr-1.5" /> {sending ? 'Sending...' : 'Send Announcement'}
              </button>
            </form>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h3 className="font-bold text-slate-900 text-base mb-4">Recent Announcements</h3>
              {broadcasts.length === 0 ? (
                <p className="text-sm text-slate-500">No announcements sent yet.</p>
              ) : (
                <div className="space-y-3">
                  {broadcasts.map((b: any) => (
                    <div key={b.id || b._id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="font-bold text-slate-900 text-sm">{b.title}</div>
                      <p className="text-xs text-slate-600 mt-1">{b.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
