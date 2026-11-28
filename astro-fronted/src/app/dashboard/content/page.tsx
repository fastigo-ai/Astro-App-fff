'use client';

import React, { useState, useEffect } from 'react';
import { BookOpen, Music, ShieldCheck, Leaf, Camera, Plus, Pencil, Trash2, X } from 'lucide-react';
import Header from '@/components/Header';
import { api } from '@/lib/api';

type CmsType = 'stories' | 'audios' | 'safety' | 'remedies' | 'bump-frames';

const TABS: { id: CmsType; label: string; icon: any }[] = [
  { id: 'stories', label: 'Vedic Stories', icon: BookOpen },
  { id: 'audios', label: 'Audio Tracks', icon: Music },
  { id: 'safety', label: 'Safety Guide', icon: ShieldCheck },
  { id: 'remedies', label: 'Dadi Ke Nuskhe', icon: Leaf },
  { id: 'bump-frames', label: 'Baby Bump Frames', icon: Camera },
];

export default function ContentCmsPage() {
  const [activeType, setActiveType] = useState<CmsType>('stories');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const loadItems = async (type: CmsType) => {
    setLoading(true);
    try {
      const res = await api.getContentList(type);
      if (res.success && Array.isArray(res.data)) {
        setItems(res.data);
      } else {
        setItems([]);
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems(activeType);
  }, [activeType]);

  const openModal = (item?: any) => {
    setEditingItem(item || null);
    if (activeType === 'stories') {
      setForm({
        title: item?.title || '',
        titleHi: item?.titleHi || '',
        category: item?.category || 'krishna',
        readTime: item?.readTime || '4 min read',
        shortDesc: item?.shortDesc || '',
        fullStory: item?.fullStory || '',
        sanskarMoral: item?.sanskarMoral || '',
      });
    } else if (activeType === 'audios') {
      setForm({
        title: item?.title || '',
        titleHi: item?.titleHi || '',
        category: item?.category || 'raagas',
        duration: item?.duration || '12 mins',
        frequency: item?.frequency || '432Hz Healing Frequency',
        audioUrl: item?.audioUrl || '',
        shortDesc: item?.shortDesc || '',
      });
    } else if (activeType === 'safety') {
      setForm({
        name: item?.name || '',
        hindiName: item?.hindiName || '',
        category: item?.category || 'food',
        status: item?.status || 'safe',
        trimesterNote: item?.trimesterNote || '',
        explanation: item?.explanation || '',
        ayurvedicView: item?.ayurvedicView || '',
      });
    } else if (activeType === 'bump-frames') {
      setForm({
        name: item?.name || '',
        week: item?.week ? String(item.week) : '',
        emoji: item?.emoji || '🌸',
        sizeLabel: item?.sizeLabel || '',
        accentColor: item?.accentColor || '#EC4899',
        bgTint: item?.bgTint || '#FDF2F8',
        borderColor: item?.borderColor || '#F472B6',
        borderRadius: item?.borderRadius ? String(item.borderRadius) : '18',
        bgImageUrl: item?.bgImageUrl || '',
      });
    } else {
      setForm({
        title: item?.title || '',
        hindiTitle: item?.hindiTitle || '',
        category: item?.category || 'nausea',
        symptom: item?.symptom || '',
        ingredients: Array.isArray(item?.ingredients) ? item.ingredients.join(', ') : '',
        dosage: item?.dosage || '',
        precautions: item?.precautions || '',
      });
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      let payload: Record<string, any> = { ...form };
      if (activeType === 'stories') {
        payload.categoryLabel = (form.category || 'krishna').toUpperCase();
        payload.imageUrl =
          editingItem?.imageUrl ||
          'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=500&auto=format&fit=crop&q=80';
      } else if (activeType === 'audios') {
        payload.categoryLabel = (form.category || 'raagas').toUpperCase();
        payload.imageUrl =
          editingItem?.imageUrl ||
          'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80';
      } else if (activeType === 'bump-frames') {
        payload.week = form.week ? Number(form.week) : undefined;
        payload.borderRadius = form.borderRadius ? Number(form.borderRadius) : 18;
      } else if (activeType === 'remedies') {
        payload.ingredients = (form.ingredients || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        payload.preparation = editingItem?.preparation || [
          'Follow traditional Ayurvedic preparation steps carefully.',
        ];
      }

      if (editingItem?.id) {
        await api.updateContentItem(activeType, editingItem.id, payload);
      } else {
        await api.createContentItem(activeType, payload);
      }
      setModalOpen(false);
      await loadItems(activeType);
    } catch (err: any) {
      alert(err.message || 'Failed to save item');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this item?')) return;
    try {
      await api.deleteContentItem(activeType, id);
      await loadItems(activeType);
    } catch (err: any) {
      alert(err.message || 'Failed to delete item');
    }
  };

  return (
    <div className="flex-1 pb-16">
      <Header
        title="App Content CMS"
        subtitle="Manage Garbh Sanskar Stories, Audio Tracks, Safety Guide & Dadi Ke Nuskhe live in the app."
        actionButton={
          <button
            onClick={() => openModal()}
            className="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-saffron-600 to-amber-500 text-white shadow-md hover:opacity-95 transition"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Add New Item
          </button>
        }
      />

      <div className="p-8 max-w-7xl mx-auto space-y-6">
        {/* Sub-navigation tabs */}
        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeType === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveType(tab.id)}
                className={`inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                  active
                    ? 'bg-saffron-600 text-white shadow'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-slate-500 text-sm">Loading content...</div>
          ) : items.length === 0 ? (
            <div className="p-10 text-center text-slate-500 text-sm">No items found. Click "Add New Item" to create one.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
                    <th className="py-3.5 px-5">Title / Name</th>
                    <th className="py-3.5 px-5">Category</th>
                    <th className="py-3.5 px-5">Details</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {items.map((item) => (
                    <tr key={item.id || item._id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-slate-900">{item.title || item.name}</div>
                        <div className="text-xs text-slate-500">{item.titleHi || item.hindiName || item.hindiTitle || ''}</div>
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          {item.categoryLabel || item.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-slate-600 text-xs max-w-md truncate">
                        {item.shortDesc || item.trimesterNote || item.symptom || item.frequency || ''}
                      </td>
                      <td className="py-3.5 px-5 text-right space-x-2">
                        <button
                          onClick={() => openModal(item)}
                          className="inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700"
                        >
                          <Pencil className="w-3.5 h-3.5 mr-1" /> Edit
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700"
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="font-bold text-slate-900">
                {editingItem ? 'Edit' : 'Add'} {TABS.find((t) => t.id === activeType)?.label}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {Object.entries(form).map(([key, val]) => (
                <div key={key}>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">{key}</label>
                  {key === 'fullStory' || key === 'explanation' || key === 'shortDesc' ? (
                    <textarea
                      rows={3}
                      value={val}
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                    />
                  ) : (
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
                    />
                  )}
                </div>
              ))}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-saffron-600 hover:bg-saffron-700 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
