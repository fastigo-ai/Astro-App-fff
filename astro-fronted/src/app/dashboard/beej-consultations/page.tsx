'use client';

import React, { useEffect, useState } from 'react';
import Header from '@/components/Header';
import { api } from '@/lib/api';
import { useRealtimeSocket } from '@/lib/useRealtimeSocket';
import {
  Stethoscope,
  Utensils,
  Sparkles,
  Activity,
  CheckCircle2,
  Clock,
  IndianRupee,
  Save,
  UserPlus,
  Video,
  Phone,
  FileText,
  Upload,
} from 'lucide-react';

const CATEGORY_META: Record<string, { label: string; icon: any; color: string }> = {
  ayurvedic: { label: 'Ayurvedic Consultation', icon: Stethoscope, color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  lifestyle_diet: { label: 'Lifestyle and Diet', icon: Utensils, color: 'text-amber-700 bg-amber-50 border-amber-200' },
  live_yoga: { label: 'Live Yoga (Fertility)', icon: Activity, color: 'text-teal-700 bg-teal-50 border-teal-200' },
  astrological: { label: 'Astrological Consultation', icon: Sparkles, color: 'text-purple-700 bg-purple-50 border-purple-200' },
};

export default function BeejConsultationsAdminPage() {
  const [tab, setTab] = useState<'requests' | 'pricing' | 'purchases'>('requests');
  const [plans, setPlans] = useState<any[]>([]);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [doctors, setDoctors] = useState<any[]>([]);

  const currentUser = api.getStoredUser();
  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';

  // Request edit drafts keyed by request id
  const [drafts, setDrafts] = useState<Record<string, any>>({});
  // Plan edit drafts keyed by category
  const [planDrafts, setPlanDrafts] = useState<Record<string, any>>({});
  // Grant access form
  const [grantPhone, setGrantPhone] = useState('');
  const [grantName, setGrantName] = useState('');
  const [grantCategory, setGrantCategory] = useState('ayurvedic');

  const loadAll = async () => {
    try {
      const res = await api.getBeejConsultationsAdmin();
      if (res.success && res.data) {
        setPlans(res.data.plans || []);
        setPurchases(res.data.purchases || []);
        setRequests(res.data.requests || []);

        const pMap: Record<string, any> = {};
        (res.data.plans || []).forEach((p: any) => {
          pMap[p.category] = { ...p, featuresText: (p.features || []).join('\n') };
        });
        setPlanDrafts(pMap);

        const rMap: Record<string, any> = {};
        (res.data.requests || []).forEach((r: any) => {
          rMap[r.id] = {
            status: r.status || 'pending',
            scheduledAt: r.scheduledAt || '',
            callLink: r.callLink || '',
            expertPhone: r.expertPhone || '',
            prescriptionUrl: r.prescriptionUrl || '',
            dietChartUrl: r.dietChartUrl || '',
            dietChartNotes: r.dietChartNotes || '',
            remediesNotes: r.remediesNotes || '',
            astrologyReportUrl: r.astrologyReportUrl || '',
            adminNotes: r.adminNotes || '',
          };
        });
        setDrafts(rMap);
      }
    } catch (err: any) {
      console.error('Failed to load Beej consultations:', err);
      setErrorMsg(err?.message || 'Failed to load Beej consultations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    if (isAdmin) {
      api
        .listStaff()
        .then((res) => {
          if (res?.data) {
            setDoctors(res.data.filter((s: any) => s.role === 'doctor'));
          }
        })
        .catch(() => {});
    }
  }, []);

  useRealtimeSocket(['inbox:doctor:all'], (evt) => {
    if (evt.type === 'NEW_CONSULTATION' || evt.type === 'CONSULTATION_UPDATED' || evt.type === 'THREAD_CLAIMED') {
      loadAll();
    }
  });

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const handleUploadDoc = async (
    reqId: string,
    field: 'prescriptionUrl' | 'dietChartUrl' | 'astrologyReportUrl',
    file?: File | null
  ) => {
    if (!file) return;
    const key = `${reqId}_${field}`;
    setUploadingKey(key);
    try {
      const res = await api.uploadMedia(file);
      if (res?.url) {
        setDrafts((prev) => ({
          ...prev,
          [reqId]: { ...(prev[reqId] || {}), [field]: res.url },
        }));
        showToast('Uploaded document to Cloudinary! Click "Update & Sync" to send to user.');
      } else {
        showToast('Upload failed. Please paste a valid URL.');
      }
    } catch (err) {
      console.error('Upload error:', err);
      showToast('Upload failed. Check backend Cloudinary config.');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSavePlan = async (category: string) => {
    const d = planDrafts[category];
    if (!d) return;
    setSavingId(category);
    setErrorMsg(null);
    try {
      const features = String(d.featuresText || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await api.updateBeejConsultationPlan(category, {
        title: d.title,
        subtitle: d.subtitle,
        price: Number(d.price) || 0,
        active: Boolean(d.active),
        features,
      });
      if (res.success) {
        showToast(`Saved "${d.title}" pricing & details`);
        await loadAll();
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save plan pricing');
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveRequest = async (id: string) => {
    const d = drafts[id];
    if (!d) return;
    setSavingId(id);
    setErrorMsg(null);
    try {
      const res = await api.updateBeejConsultationRequest(id, d);
      if (res.success) {
        showToast('Consultation request updated & synced to user app');
        await loadAll();
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update consultation request');
    } finally {
      setSavingId(null);
    }
  };

  const handleGrantAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!grantPhone.trim()) return;
    setSavingId('grant');
    setErrorMsg(null);
    try {
      const res = await api.grantBeejConsultationAccess({
        phone: grantPhone.trim(),
        userName: grantName.trim() || undefined,
        category: grantCategory,
      });
      if (res.success) {
        showToast(`Granted ${grantCategory} access to ${grantPhone}`);
        setGrantPhone('');
        setGrantName('');
        await loadAll();
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to grant consultation access');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <Header title="Beej Sanskar Consultations & Add-Ons" />

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl text-sm font-semibold flex items-center justify-between">
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg(null)} className="text-xs underline">Dismiss</button>
          </div>
        )}
        {statusMsg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex gap-2">
            <button
              onClick={() => setTab('requests')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
                tab === 'requests' ? 'bg-amber-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              User Requests ({requests.length})
            </button>
            <button
              onClick={() => setTab('pricing')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
                tab === 'pricing' ? 'bg-amber-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Add-On Pricing ({plans.length})
            </button>
            <button
              onClick={() => setTab('purchases')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
                tab === 'purchases' ? 'bg-amber-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Purchased Access ({purchases.length})
            </button>
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center text-slate-500 font-semibold">
            Loading Beej Sanskar consultations...
          </div>
        ) : tab === 'pricing' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {plans.map((plan) => {
              const d = planDrafts[plan.category] || plan;
              const meta = CATEGORY_META[plan.category] || CATEGORY_META.ayurvedic;
              const Icon = meta.icon;
              return (
                <div key={plan.category} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-xl border ${meta.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900">{plan.title}</h3>
                        <p className="text-xs text-slate-500 uppercase tracking-wide">{plan.category}</p>
                      </div>
                    </div>
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                      <input
                        type="checkbox"
                        checked={Boolean(d.active)}
                        onChange={(e) =>
                          setPlanDrafts((prev) => ({
                            ...prev,
                            [plan.category]: { ...d, active: e.target.checked },
                          }))
                        }
                      />
                      Active
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Heading Title</label>
                      <input
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                        value={d.title || ''}
                        onChange={(e) =>
                          setPlanDrafts((prev) => ({ ...prev, [plan.category]: { ...d, title: e.target.value } }))
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Extra Price (₹ INR)</label>
                      <div className="relative">
                        <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="number"
                          className="w-full border border-slate-300 rounded-xl pl-8 pr-3 py-2 text-sm font-bold text-slate-900"
                          value={d.price ?? 0}
                          onChange={(e) =>
                            setPlanDrafts((prev) => ({ ...prev, [plan.category]: { ...d, price: e.target.value } }))
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Subtitle</label>
                    <input
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                      value={d.subtitle || ''}
                      onChange={(e) =>
                        setPlanDrafts((prev) => ({ ...prev, [plan.category]: { ...d, subtitle: e.target.value } }))
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Included Points (one per line)</label>
                    <textarea
                      rows={4}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                      value={d.featuresText || ''}
                      onChange={(e) =>
                        setPlanDrafts((prev) => ({ ...prev, [plan.category]: { ...d, featuresText: e.target.value } }))
                      }
                    />
                  </div>

                  <button
                    onClick={() => handleSavePlan(plan.category)}
                    disabled={savingId === plan.category}
                    className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition"
                  >
                    <Save className="w-4 h-4" />
                    <span>{savingId === plan.category ? 'Saving...' : 'Save Pricing & Details'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        ) : tab === 'purchases' ? (
          <div className="space-y-6">
            <form
              onSubmit={handleGrantAccess}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-wrap items-end gap-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">User Phone</label>
                <input
                  placeholder="10-digit phone"
                  value={grantPhone}
                  onChange={(e) => setGrantPhone(e.target.value)}
                  className="border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">User Name (optional)</label>
                <input
                  placeholder="Member name"
                  value={grantName}
                  onChange={(e) => setGrantName(e.target.value)}
                  className="border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Consultation Add-On</label>
                <select
                  value={grantCategory}
                  onChange={(e) => setGrantCategory(e.target.value)}
                  className="border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                >
                  <option value="ayurvedic">Ayurvedic Consultation</option>
                  <option value="lifestyle_diet">Lifestyle and Diet</option>
                  <option value="live_yoga">Live Yoga (Fertility)</option>
                  <option value="astrological">Astrological Consultation</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={savingId === 'grant'}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>Grant Access</span>
              </button>
            </form>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Consultation</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Payment ID</th>
                    <th className="px-4 py-3">Purchased At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {purchases.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                        No consultation add-on purchases yet.
                      </td>
                    </tr>
                  ) : (
                    purchases.map((p) => (
                      <tr key={p.id}>
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          {p.userName || 'Member'} <span className="text-slate-500 font-normal">({p.phone})</span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-amber-700">{p.planTitle}</td>
                        <td className="px-4 py-3 font-bold">₹{p.amount}</td>
                        <td className="px-4 py-3 text-xs text-slate-500">{p.paymentId}</td>
                        <td className="px-4 py-3 text-xs text-slate-500">
                          {p.purchasedAt ? new Date(p.purchasedAt).toLocaleString() : '-'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
                No personal consultation requests submitted by users yet.
              </div>
            ) : (
              requests.map((req) => {
                const d = drafts[req.id] || {};
                const meta = CATEGORY_META[req.category] || CATEGORY_META.ayurvedic;
                const Icon = meta.icon;
                return (
                  <div key={req.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-3">
                        <div className={`p-2.5 rounded-xl border ${meta.color}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-slate-900">{meta.label}</h3>
                            {req.isFollowUp && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold">
                                Follow-up
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">
                            {req.userName || 'Member'} • {req.phone} •{' '}
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                              {req.callMode === 'video' ? <Video className="w-3 h-3" /> : <Phone className="w-3 h-3" />}
                              {req.callMode === 'video' ? 'Video Call' : 'Phone Call'}
                            </span>
                            {req.preferredDate ? ` • Pref: ${req.preferredDate} ${req.preferredSlot || ''}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {isAdmin && doctors.length > 0 && (
                          <select
                            value={req.assignedDoctorPhone || ''}
                            onChange={async (e) => {
                              const phone = e.target.value;
                              const doc = doctors.find((d) => d.phone === phone);
                              if (!doc) return;
                              try {
                                await api.claimBeejConsultationRequest(
                                  req.id,
                                  doc.name || doc.phone,
                                  doc.phone
                                );
                                await loadAll();
                              } catch (err: any) {
                                setErrorMsg(err?.message || 'Failed to reassign consultation');
                              }
                            }}
                            className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white border border-slate-300 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          >
                            <option value="">Reassign Doctor...</option>
                            {doctors.map((doc) => (
                              <option key={doc.phone} value={doc.phone}>
                                {doc.name || doc.phone} ({doc.specialty || 'general'})
                              </option>
                            ))}
                          </select>
                        )}
                        {req.assignedDoctorName ? (
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                            Assigned: {req.assignedDoctorName}
                          </span>
                        ) : (
                          <button
                            onClick={async () => {
                              try {
                                await api.claimBeejConsultationRequest(req.id);
                                await loadAll();
                              } catch (err: any) {
                                setErrorMsg(err?.message || 'Failed to claim consultation');
                              }
                            }}
                            className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700"
                          >
                            Claim Request
                          </button>
                        )}
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                            req.status === 'completed'
                              ? 'bg-emerald-100 text-emerald-700'
                              : req.status === 'scheduled'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {req.status || 'pending'}
                        </span>
                      </div>
                    </div>

                    {req.notes && (
                      <div className="bg-slate-50 rounded-xl p-3 text-sm text-slate-700">
                        <span className="font-bold text-slate-900">User Notes: </span>
                        {req.notes}
                      </div>
                    )}

                    {Array.isArray(req.selectedFocus) && req.selectedFocus.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {req.selectedFocus.map((f: string) => (
                          <span key={f} className="text-xs px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 font-semibold">
                            {f}
                          </span>
                        ))}
                      </div>
                    )}

                    {req.coupleDetails && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-purple-50/70 border border-purple-100 rounded-xl p-4 text-xs">
                        <div>
                          <p className="font-bold text-purple-900 mb-1">Partner 1 Details</p>
                          <p>Name: {req.coupleDetails.partner1?.name || '-'}</p>
                          <p>DOB: {req.coupleDetails.partner1?.dob || '-'} • TOB: {req.coupleDetails.partner1?.tob || '-'}</p>
                          <p>POB: {req.coupleDetails.partner1?.pob || '-'}</p>
                        </div>
                        <div>
                          <p className="font-bold text-purple-900 mb-1">Partner 2 Details</p>
                          <p>Name: {req.coupleDetails.partner2?.name || '-'}</p>
                          <p>DOB: {req.coupleDetails.partner2?.dob || '-'} • TOB: {req.coupleDetails.partner2?.tob || '-'}</p>
                          <p>POB: {req.coupleDetails.partner2?.pob || '-'}</p>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Status</label>
                        <select
                          className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                          value={d.status || 'pending'}
                          onChange={(e) =>
                            setDrafts((prev) => ({ ...prev, [req.id]: { ...d, status: e.target.value } }))
                          }
                        >
                          <option value="pending">Pending</option>
                          <option value="scheduled">Scheduled</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Scheduled Date &amp; Time</label>
                        <div className="flex gap-2">
                          <input
                            placeholder="e.g. 18 Dec, 4:00 PM"
                            className="flex-1 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                            value={d.scheduledAt || ''}
                            onChange={(e) =>
                              setDrafts((prev) => ({ ...prev, [req.id]: { ...d, scheduledAt: e.target.value } }))
                            }
                          />
                          <input
                            type="datetime-local"
                            title="Pick Date & Time"
                            className="w-10 border border-slate-300 rounded-xl px-1.5 py-2 text-xs text-slate-700"
                            onChange={(e) => {
                              if (!e.target.value) return;
                              const formatted = new Date(e.target.value).toLocaleString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              });
                              setDrafts((prev) => ({ ...prev, [req.id]: { ...d, scheduledAt: formatted } }));
                            }}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Call / Video Call Link</label>
                        <input
                          placeholder="https://meet.google.com/..."
                          className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                          value={d.callLink || ''}
                          onChange={(e) =>
                            setDrafts((prev) => ({ ...prev, [req.id]: { ...d, callLink: e.target.value } }))
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Practitioner Contact Phone (optional)</label>
                        <input
                          placeholder="e.g. +91 9876543210"
                          className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                          value={d.expertPhone || ''}
                          onChange={(e) =>
                            setDrafts((prev) => ({ ...prev, [req.id]: { ...d, expertPhone: e.target.value } }))
                          }
                        />
                      </div>
                    </div>

                    {req.category === 'ayurvedic' && (
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">
                          Prescription Document URL (PDF / Image — Cloudinary)
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <input
                            placeholder="https://res.cloudinary.com/.../prescription.pdf"
                            className="flex-1 min-w-[220px] border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                            value={d.prescriptionUrl || ''}
                            onChange={(e) =>
                              setDrafts((prev) => ({ ...prev, [req.id]: { ...d, prescriptionUrl: e.target.value } }))
                            }
                          />
                          <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5">
                            <Upload className="w-3.5 h-3.5" />
                            <span>
                              {uploadingKey === `${req.id}_prescriptionUrl` ? 'Uploading...' : 'Upload to Cloudinary'}
                            </span>
                            <input
                              type="file"
                              accept=".pdf,image/*"
                              className="hidden"
                              onChange={(e) => handleUploadDoc(req.id, 'prescriptionUrl', e.target.files?.[0])}
                            />
                          </label>
                        </div>
                      </div>
                    )}

                    {req.category === 'lifestyle_diet' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">
                            Fertility-Based Diet Chart URL (PDF / Image — Cloudinary)
                          </label>
                          <div className="flex gap-2">
                            <input
                              placeholder="https://res.cloudinary.com/.../diet-chart.pdf"
                              className="flex-1 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                              value={d.dietChartUrl || ''}
                              onChange={(e) =>
                                setDrafts((prev) => ({ ...prev, [req.id]: { ...d, dietChartUrl: e.target.value } }))
                              }
                            />
                            <label className="cursor-pointer px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold inline-flex items-center gap-1">
                              <Upload className="w-3.5 h-3.5" />
                              <span>{uploadingKey === `${req.id}_dietChartUrl` ? '...' : 'Upload'}</span>
                              <input
                                type="file"
                                accept=".pdf,image/*"
                                className="hidden"
                                onChange={(e) => handleUploadDoc(req.id, 'dietChartUrl', e.target.files?.[0])}
                              />
                            </label>
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">Diet Chart Summary</label>
                          <input
                            placeholder="Morning, lunch, evening fertility foods..."
                            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                            value={d.dietChartNotes || ''}
                            onChange={(e) =>
                              setDrafts((prev) => ({ ...prev, [req.id]: { ...d, dietChartNotes: e.target.value } }))
                            }
                          />
                        </div>
                      </div>
                    )}

                    {req.category === 'live_yoga' && (
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">
                          Yoga, Pranayama, Kumbhaka & Remedies Plan
                        </label>
                        <textarea
                          rows={2}
                          placeholder="Prescribed asanas, Kumbhaka counts, Yoga Nidra guidance & remedies..."
                          className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                          value={d.remediesNotes || ''}
                          onChange={(e) =>
                            setDrafts((prev) => ({ ...prev, [req.id]: { ...d, remediesNotes: e.target.value } }))
                          }
                        />
                      </div>
                    )}

                    {req.category === 'astrological' && (
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">
                          Astrology Report / Remedies PDF URL (Optional — Cloudinary)
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <input
                            placeholder="https://res.cloudinary.com/.../astrology-report.pdf"
                            className="flex-1 min-w-[220px] border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                            value={d.astrologyReportUrl || ''}
                            onChange={(e) =>
                              setDrafts((prev) => ({ ...prev, [req.id]: { ...d, astrologyReportUrl: e.target.value } }))
                            }
                          />
                          <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold inline-flex items-center gap-1.5">
                            <Upload className="w-3.5 h-3.5" />
                            <span>
                              {uploadingKey === `${req.id}_astrologyReportUrl` ? 'Uploading...' : 'Upload to Cloudinary'}
                            </span>
                            <input
                              type="file"
                              accept=".pdf,image/*"
                              className="hidden"
                              onChange={(e) => handleUploadDoc(req.id, 'astrologyReportUrl', e.target.files?.[0])}
                            />
                          </label>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        placeholder="Practitioner / Admin response note for the user..."
                        className="flex-1 min-w-[240px] border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900"
                        value={d.adminNotes || ''}
                        onChange={(e) =>
                          setDrafts((prev) => ({ ...prev, [req.id]: { ...d, adminNotes: e.target.value } }))
                        }
                      />
                      <button
                        onClick={() => handleSaveRequest(req.id)}
                        disabled={savingId === req.id}
                        className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm flex items-center gap-2"
                      >
                        <Save className="w-4 h-4" />
                        <span>{savingId === req.id ? 'Saving...' : 'Update & Sync'}</span>
                      </button>
                      {req.status !== 'completed' && (
                        <button
                          onClick={async () => {
                            setSavingId(req.id);
                            setErrorMsg(null);
                            try {
                              await api.updateBeejConsultationRequest(req.id, {
                                ...(drafts[req.id] || {}),
                                status: 'completed',
                                endedAt: new Date().toISOString(),
                              });
                              showToast('Session ended & marked completed!');
                              await loadAll();
                            } catch (err: any) {
                              setErrorMsg(err?.message || 'Failed to end consultation session');
                            } finally {
                              setSavingId(null);
                            }
                          }}
                          disabled={savingId === req.id}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm"
                        >
                          End Session
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
