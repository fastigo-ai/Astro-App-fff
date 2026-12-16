'use client';

import React, { useEffect, useState } from 'react';
import Header from '@/components/Header';
import { api } from '@/lib/api';
import { API_BASE_URL } from '@/lib/constants';
import {
  Sparkles,
  CheckCircle2,
  Video,
  FileUp,
  Send,
  Bell,
  FileText,
  Clock,
  Download,
  UserCheck,
  XCircle,
} from 'lucide-react';

export default function AstrologyConsultsPage() {
  const [consultations, setConsultations] = useState<any[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [zoomInput, setZoomInput] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [pdfNotes, setPdfNotes] = useState('');
  const [reassignTo, setReassignTo] = useState('Pandit Raghav Shastri');
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  const loadData = async () => {
    try {
      const res = await api.listAstrologyConsultations();
      if (res.success && Array.isArray(res.data)) {
        setConsultations(res.data);
        setPendingCount(res.pendingCount || 0);
        if (!selectedId && res.data.length > 0) {
          const first = res.data[0];
          setSelectedId(first._id || first.id);
          setZoomInput(first.zoomLink || '');
        }
      }
    } catch (e: any) {
      setActionError(e?.message || 'Failed to load astrology consultations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    let ws: WebSocket | null = null;
    try {
      const origin = new URL(API_BASE_URL).origin;
      const wsUrl = origin.replace(/^http/, 'ws') + '/ws/astrology';
      ws = new WebSocket(wsUrl);
      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          if (msg.type === 'NEW_CONSULTATION' && msg.data) {
            setConsultations((prev) => {
              const id = msg.data._id || msg.data.id;
              if (prev.some((c) => (c._id || c.id) === id)) return prev;
              return [msg.data, ...prev];
            });
            setPendingCount((p) => p + 1);
          } else if (msg.type === 'CONSULTATION_UPDATED' && msg.data) {
            const uid = msg.data._id || msg.data.id;
            setConsultations((prev) => prev.map((c) => ((c._id || c.id) === uid ? msg.data : c)));
          }
        } catch {}
      };
    } catch {}

    return () => {
      ws?.close();
    };
  }, []);

  const selected = consultations.find((c) => (c._id || c.id) === selectedId) || null;

  const handleSelect = (item: any) => {
    setSelectedId(item._id || item.id);
    setZoomInput(item.zoomLink || '');
  };

  const updateSelectedRecord = (updated: any) => {
    const uid = updated._id || updated.id;
    setConsultations((prev) => prev.map((c) => ((c._id || c.id) === uid ? updated : c)));
    setPendingCount((prev) =>
      updated.status !== 'pending' ? Math.max(0, prev - 1) : prev
    );
  };

  const handleAccept = async () => {
    if (!selected) return;
    setBusyAction(true);
    setActionError(null);
    try {
      const res = await api.acceptAstrologyConsultation(selected._id || selected.id, {
        zoomLink: zoomInput.trim() || undefined,
      });
      if (res.success && res.data) updateSelectedRecord(res.data);
    } catch (e: any) {
      setActionError(e?.message || 'Failed to accept consultation');
    } finally {
      setBusyAction(false);
    }
  };

  const handleDecline = async () => {
    if (!selected) return;
    setBusyAction(true);
    setActionError(null);
    try {
      const res = await api.declineAstrologyConsultation(selected._id || selected.id, {
        reassignTo: reassignTo.trim() || 'Another Astrologer',
      });
      if (res.success && res.data) updateSelectedRecord(res.data);
    } catch (e: any) {
      setActionError(e?.message || 'Failed to decline consultation');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveZoom = async () => {
    if (!selected || !zoomInput.trim()) return;
    setBusyAction(true);
    setActionError(null);
    try {
      const res = await api.updateAstrologyZoom(selected._id || selected.id, zoomInput.trim());
      if (res.success && res.data) updateSelectedRecord(res.data);
    } catch (e: any) {
      setActionError(e?.message || 'Failed to save Zoom link');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSendChat = async () => {
    if (!selected || !chatInput.trim()) return;
    setBusyAction(true);
    setActionError(null);
    try {
      const res = await api.replyAstrologyChat(selected._id || selected.id, chatInput.trim());
      if (res.success && res.data) {
        updateSelectedRecord(res.data);
        setChatInput('');
      }
    } catch (e: any) {
      setActionError(e?.message || 'Failed to send chat message');
    } finally {
      setBusyAction(false);
    }
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selected) return;
    setUploadingPdf(true);
    setUploadError(null);
    try {
      const formData = new FormData();
      formData.append('pdf', file);
      if (pdfNotes.trim()) formData.append('notes', pdfNotes.trim());
      const res = await api.uploadAstrologyPdf(selected._id || selected.id, formData);
      if (res.success && res.data) {
        updateSelectedRecord(res.data);
        setPdfNotes('');
      } else {
        setUploadError(res.message || res.error || 'Failed to upload PDF.');
      }
    } catch (err: any) {
      setUploadError(err?.message || 'Failed to upload PDF.');
    } finally {
      setUploadingPdf(false);
      e.target.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header
        title="Astrology & Kundali Consultations"
        subtitle="Accept user requests, share Zoom links, upload PDF reports & chat directly"
      />

      <main className="p-6 max-w-7xl mx-auto space-y-5">
        {actionError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-4 text-xs font-semibold flex items-center justify-between">
            <span>{actionError}</span>
            <button onClick={() => setActionError(null)} className="text-rose-600 underline">Dismiss</button>
          </div>
        )}
        {pendingCount > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Bell className="w-5 h-5 text-amber-600 animate-bounce" />
              <p className="text-sm font-bold text-amber-900">
                {pendingCount} new user consultation request{pendingCount > 1 ? 's' : ''} waiting for Astrologer acceptance!
              </p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-200 text-amber-900">
              ACTION REQUIRED
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Requests List */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 max-h-[78vh] overflow-y-auto">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              Consultation Requests ({consultations.length})
            </h3>

            {loading ? (
              <p className="text-xs text-slate-500 py-8 text-center">Loading requests...</p>
            ) : consultations.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                No astrology consultation requests yet.
              </p>
            ) : (
              consultations.map((item) => {
                const id = item._id || item.id;
                const active = id === selectedId;
                return (
                  <button
                    key={id}
                    onClick={() => handleSelect(item)}
                    className={`w-full text-left p-3.5 rounded-xl border transition ${
                      active
                        ? 'border-purple-500 bg-purple-50/70'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-sm text-slate-900">
                        {item.motherName} &amp; {item.fatherName}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          item.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : item.status === 'accepted'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      <span className="font-semibold text-purple-700 capitalize">
                        {(item.programId || 'garbh_sanskar').replace(/_/g, ' ')}
                      </span>{' '}
                      • {item.withKundaliPdf ? 'With Kundali PDF (₹3,100)' : 'Without PDF (₹2,100)'}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Just now'}
                    </p>
                  </button>
                );
              })
            )}
          </div>

          {/* Right: Workspace */}
          <div className="lg:col-span-8 space-y-5">
            {!selected ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
                Select a consultation request to view couple details, accept, add Zoom URL, upload PDF, and chat.
              </div>
            ) : (
              <>
                {/* Details + Accept / Decline Card */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h2 className="text-lg font-bold text-slate-900">
                        {selected.motherName} &amp; {selected.fatherName}
                      </h2>
                      <p className="text-xs text-slate-600">
                        User: <span className="font-semibold">{selected.userName || selected.motherName}</span> • Phone:{' '}
                        <span className="font-semibold">{selected.phone || '—'}</span> • ID: {selected.userId}
                      </p>
                      <p className="text-xs text-slate-500">
                        Course:{' '}
                        <span className="font-semibold text-indigo-700 capitalize">
                          {(selected.programId || 'garbh_sanskar').replace(/_/g, ' ')}
                        </span>{' '}
                        • Gotra: <span className="font-semibold">{selected.gotra || '—'}</span> •{' '}
                        {selected.withKundaliPdf
                          ? 'Plan: With Kundali PDF (₹3,100)'
                          : 'Plan: Without Kundali PDF (₹2,100)'}{' '}
                        • Assigned: <span className="font-semibold text-purple-700">{selected.assignedAstrologer || 'Unassigned'}</span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {selected.status === 'pending' ? (
                        <button
                          onClick={handleAccept}
                          disabled={busyAction}
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Accept
                        </button>
                      ) : (
                        <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5">
                          <UserCheck className="w-4 h-4" />
                          Accepted ({selected.status})
                        </span>
                      )}

                      <div className="flex items-center gap-1.5">
                        <select
                          value={reassignTo}
                          onChange={(e) => setReassignTo(e.target.value)}
                          className="px-2.5 py-2 text-xs border border-slate-300 rounded-xl bg-slate-50"
                        >
                          <option value="Pandit Raghav Shastri">Pandit Raghav Shastri</option>
                          <option value="Acharya Vidyadhar Bhatt">Acharya Vidyadhar Bhatt</option>
                          <option value="Dr. Devendra Joshi">Dr. Devendra Joshi</option>
                        </select>
                        <button
                          onClick={handleDecline}
                          disabled={busyAction}
                          className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1"
                        >
                          <XCircle className="w-4 h-4" />
                          Decline &amp; Forward
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Uploaded Documents (Only for With Kundali PDF plan) */}
                  {selected.withKundaliPdf &&
                    (selected.userKundaliUrl ||
                      selected.kundliPdfUrl ||
                      (selected.messages || []).some((m: any) => m.pdfUrl)) && (
                    <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-indigo-900 mr-1">Documents:</span>
                      {selected.userKundaliUrl && (
                        <a
                          href={selected.userKundaliUrl}
                          download={selected.userKundaliName || 'User_Kundali'}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-white border border-indigo-200 text-indigo-700 text-xs font-bold flex items-center gap-1.5 hover:bg-indigo-100"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download User Kundali ({selected.userKundaliName || 'Document'})
                        </a>
                      )}
                      {selected.kundliPdfUrl && (
                        <a
                          href={selected.kundliPdfUrl}
                          download="Kundali_Consultation_Report.pdf"
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-700"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download Astrologer PDF
                        </a>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                      <p className="font-bold text-purple-700">Partner 1</p>
                      <p>Name: {selected.motherName}</p>
                      <p>DOB: {selected.motherDob} {selected.motherTob ? `• ${selected.motherTob}` : ''}</p>
                      <p>Place: {selected.placeOfBirth}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                      <p className="font-bold text-purple-700">Partner 2</p>
                      <p>Name: {selected.fatherName}</p>
                      <p>DOB: {selected.fatherDob} {selected.fatherTob ? `• ${selected.fatherTob}` : ''}</p>
                      <p>Place: {selected.partner2Pob || '—'}</p>
                    </div>
                  </div>

                  {selected.questions && (
                    <div className="p-3 rounded-xl bg-purple-50 border border-purple-100 text-xs text-purple-900">
                      <span className="font-bold">User Question: </span>
                      {selected.questions}
                    </div>
                  )}

                  {/* Zoom URL + PDF Upload */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                        <Video className="w-3.5 h-3.5 text-indigo-600" />
                        Zoom Consultation Join URL
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          value={zoomInput}
                          onChange={(e) => setZoomInput(e.target.value)}
                          placeholder="https://zoom.us/j/..."
                          className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-xl bg-slate-50"
                        />
                        <button
                          onClick={handleSaveZoom}
                          disabled={busyAction || !zoomInput.trim()}
                          className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 disabled:opacity-50"
                        >
                          Send Zoom
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                        <FileUp className="w-3.5 h-3.5 text-purple-600" />
                        Upload Kundali / Consultation PDF
                      </label>
                      {selected.withKundaliPdf ? (
                        <>
                          <input
                            type="text"
                            value={pdfNotes}
                            onChange={(e) => setPdfNotes(e.target.value)}
                            placeholder="Optional summary notes with PDF..."
                            className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-xl bg-slate-50"
                          />
                          <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer">
                            <FileText className="w-4 h-4" />
                            {uploadingPdf ? 'Uploading PDF to Cloud...' : 'Choose & Upload PDF to Chat'}
                            <input
                              type="file"
                              accept="application/pdf,.pdf"
                              onChange={handlePdfUpload}
                              className="hidden"
                              disabled={uploadingPdf}
                            />
                          </label>
                          {uploadError && (
                            <p className="text-[11px] font-semibold text-rose-600">{uploadError}</p>
                          )}
                        </>
                      ) : (
                        <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-[11px] text-slate-600">
                          Without Kundali PDF (₹2,100) plan — Astrologer PDF upload is disabled. User can still upload their own Kundali in chat.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Live Chat Box */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col h-[360px]">
                  <h3 className="text-sm font-bold text-slate-900 mb-3">
                    Direct Astrologer Chat with User
                  </h3>
                  <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                    {(selected.messages || []).map((m: any) => (
                      <div
                        key={m.id}
                        className={`p-3 rounded-xl text-xs max-w-[82%] ${
                          m.sender === 'astrologer'
                            ? 'ml-auto bg-purple-600 text-white'
                            : 'bg-slate-100 text-slate-800'
                        }`}
                      >
                        <p className="font-bold text-[10px] opacity-80 mb-0.5">{m.senderName}</p>
                        <p className="whitespace-pre-wrap">{m.text}</p>
                        {m.zoomLink && (
                          <a
                            href={m.zoomLink}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block mt-1.5 underline font-bold"
                          >
                            🎥 Join Zoom Link
                          </a>
                        )}
                        {selected.withKundaliPdf && m.pdfUrl && (
                          <a
                            href={m.pdfUrl}
                            download={m.pdfName || 'Kundali_Report'}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 mt-1.5 underline font-bold"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Download {m.pdfName || 'Document'}
                          </a>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 flex gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                      placeholder="Write guidance, remedies, or reply to user..."
                      className="flex-1 px-3.5 py-2 text-xs border border-slate-300 rounded-xl bg-slate-50"
                    />
                    <button
                      onClick={handleSendChat}
                      disabled={busyAction || !chatInput.trim()}
                      className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Send
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
