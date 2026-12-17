'use client';

import React, { useEffect, useState } from 'react';
import { LifeBuoy, Send, CheckCircle, MessageSquare, PhoneCall, UserCheck } from 'lucide-react';
import Header from '@/components/Header';
import { api } from '@/lib/api';
import { useRealtimeSocket } from '@/lib/useRealtimeSocket';

const getTicketId = (t: any) => t?._id || t?.id;

export default function SupportTicketsPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [expertPhoneInput, setExpertPhoneInput] = useState('+91 98100 00108');
  const [accepting, setAccepting] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doctors, setDoctors] = useState<any[]>([]);

  const currentUser = api.getStoredUser();
  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';

  const loadTickets = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.listTickets();
      if (res.success && res.data) {
        setTickets(res.data);
        if (selectedTicket) {
          const selId = getTicketId(selectedTicket);
          const updated = res.data.find((t: any) => getTicketId(t) === selId);
          if (updated) setSelectedTicket(updated);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load support tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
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

  const selectedId = selectedTicket ? getTicketId(selectedTicket) : '';
  useRealtimeSocket(
    ['inbox:support', 'inbox:doctor:all', selectedId ? `support:${selectedId}` : ''],
    (evt) => {
      if (evt.type === 'NEW_TICKET' && evt.data) {
        setTickets((prev) => {
          const tid = getTicketId(evt.data);
          if (prev.some((t) => getTicketId(t) === tid)) return prev;
          return [evt.data, ...prev];
        });
      } else if (evt.type === 'TICKET_UPDATED' || evt.type === 'THREAD_CLAIMED') {
        if (evt.data) {
          const tid = getTicketId(evt.data);
          setTickets((prev) => prev.map((t) => (getTicketId(t) === tid ? evt.data : t)));
          if (selectedId && tid === selectedId) setSelectedTicket(evt.data);
        }
      } else if (evt.type === 'NEW_MESSAGE' && evt.data?.ticket) {
        const updated = evt.data.ticket;
        const tid = getTicketId(updated);
        setTickets((prev) => prev.map((t) => (getTicketId(t) === tid ? updated : t)));
        if (selectedId && tid === selectedId) setSelectedTicket(updated);
      }
    }
  );

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyMessage.trim() || sendingReply) return;

    try {
      setSendingReply(true);
      setError(null);
      await api.replyTicket(getTicketId(selectedTicket), replyMessage.trim());
      setReplyMessage('');
      loadTickets();
    } catch (err: any) {
      setError(err.message || 'Failed to send reply');
    } finally {
      setSendingReply(false);
    }
  };

  const handleAcceptTicket = async () => {
    if (!selectedTicket || accepting) return;
    const tid = getTicketId(selectedTicket);
    const cleanPhone = expertPhoneInput.trim() || '+91 98100 00108';
    try {
      setAccepting(true);
      setError(null);
      await api.updateTicketStatus(tid, 'in_progress', {
        assignedAdmin: 'AstroBaby Expert Support',
        expertPhone: cleanPhone,
      });
      await api.replyTicket(
        tid,
        `Your ticket has been accepted by AstroBaby Expert Support. You can chat here or call our AstroBaby Expert directly at ${cleanPhone}.`
      );
      loadTickets();
    } catch (err: any) {
      setError(err.message || 'Failed to accept ticket');
    } finally {
      setAccepting(false);
    }
  };

  const handleResolve = async (id: string) => {
    if (resolving) return;
    try {
      setResolving(true);
      setError(null);
      await api.updateTicketStatus(id, 'resolved');
      loadTickets();
    } catch (err: any) {
      setError(err.message || 'Failed to update ticket status');
    } finally {
      setResolving(false);
    }
  };

  return (
    <div className="flex-1 pb-16">
      <Header
        title="Role-Based Customer Support & Live Tickets"
        subtitle="Manage inquiries from pregnant mothers, kit dispatch queries, and clinical questions."
      />

      <div className="p-8 max-w-7xl mx-auto space-y-4">
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between">
            <span className="font-semibold">{error}</span>
            <button onClick={loadTickets} className="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold">
              Retry
            </button>
          </div>
        )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Ticket List Column */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col h-[700px]">
          <div className="p-4 border-b border-slate-200 bg-slate-50 font-bold text-xs uppercase tracking-wider text-slate-600">
            Support Inquiries ({tickets.length})
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading tickets...</div>
            ) : tickets.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">No support tickets found.</div>
            ) : (
              tickets.map((t) => {
                const tid = getTicketId(t);
                const isSelected = getTicketId(selectedTicket) === tid;
                return (
                  <div
                    key={tid}
                    onClick={() => setSelectedTicket(t)}
                    className={`p-4 cursor-pointer transition ${
                      isSelected ? 'bg-amber-50/70 border-l-4 border-saffron-600' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-900 truncate max-w-[150px]">
                        {t.subject || 'Support Ticket'}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                          t.status === 'resolved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : t.status === 'in_progress'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 font-mono">{t.userPhone || t.phone}</p>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-1">
                      {t.messages?.[t.messages.length - 1]?.text || 'No message content'}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Message Thread Column */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[700px] overflow-hidden">
          {selectedTicket ? (
            <>
              {/* Thread Header */}
              <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{selectedTicket.subject}</h4>
                  <p className="text-xs text-slate-500 font-mono">
                    User: {selectedTicket.userName ? `${selectedTicket.userName} • ` : ''}{selectedTicket.userPhone || selectedTicket.phone} • Category: {selectedTicket.category || 'General'}
                    {selectedTicket.doctorCategory ? ` (${selectedTicket.doctorCategory})` : ''}
                    {selectedTicket.assignedAdmin ? ` • Assigned: ${selectedTicket.assignedAdmin}` : ''}
                  </p>
                  {selectedTicket.expertPhone && (
                    <p className="text-xs text-teal-700 font-semibold mt-0.5 flex items-center gap-1">
                      <PhoneCall className="w-3 h-3" /> Shared Expert No: {selectedTicket.expertPhone}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isAdmin && doctors.length > 0 && selectedTicket.status !== 'resolved' && (
                    <select
                      value={selectedTicket.assignedDoctorPhone || ''}
                      onChange={async (e) => {
                        const phone = e.target.value;
                        const doc = doctors.find((d) => d.phone === phone);
                        if (!doc) return;
                        try {
                          await api.claimTicket(
                            getTicketId(selectedTicket),
                            doc.name || doc.phone,
                            doc.phone
                          );
                          loadTickets();
                        } catch (err: any) {
                          setError(err?.message || 'Failed to reassign ticket');
                        }
                      }}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="">Reassign to Doctor...</option>
                      {doctors.map((doc) => (
                        <option key={doc.phone} value={doc.phone}>
                          {doc.name || doc.phone} ({doc.specialty || 'general'})
                        </option>
                      ))}
                    </select>
                  )}
                  {!selectedTicket.assignedDoctorPhone && selectedTicket.status !== 'resolved' && (
                    <button
                      onClick={async () => {
                        try {
                          await api.claimTicket(getTicketId(selectedTicket));
                          loadTickets();
                        } catch (err: any) {
                          setError(err?.message || 'Failed to claim ticket');
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-100 text-indigo-800 hover:bg-indigo-200 flex items-center"
                    >
                      <UserCheck className="w-3.5 h-3.5 mr-1" /> Claim Ticket
                    </button>
                  )}
                  {selectedTicket.status !== 'resolved' && (
                    <button
                      onClick={() => handleResolve(getTicketId(selectedTicket))}
                      disabled={resolving}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-800 hover:bg-emerald-200 flex items-center disabled:opacity-50"
                    >
                      <CheckCircle className="w-3.5 h-3.5 mr-1" /> {resolving ? 'Resolving...' : 'Mark Resolved'}
                    </button>
                  )}
                </div>
              </div>

              {/* Accept Ticket & Share AstroBaby Expert Number Bar */}
              {selectedTicket.status === 'open' && (
                <div className="px-4 py-3 bg-teal-50 border-b border-teal-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-teal-900 font-semibold">
                    Accept this ticket to unlock live chat &amp; share AstroBaby Expert number with the parent:
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={expertPhoneInput}
                      onChange={(e) => setExpertPhoneInput(e.target.value)}
                      placeholder="AstroBaby Expert No."
                      className="px-2.5 py-1.5 text-xs bg-white border border-teal-300 rounded-lg font-mono w-40"
                    />
                    <button
                      onClick={handleAcceptTicket}
                      disabled={accepting}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white flex items-center gap-1 disabled:opacity-60"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>{accepting ? 'Accepting...' : 'Accept & Connect'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
                {selectedTicket.messages?.map((msg: any, i: number) => {
                  const isAdmin =
                    msg.sender === 'admin' ||
                    msg.senderRole === 'admin' ||
                    msg.senderRole === 'super_admin';
                  return (
                    <div
                      key={i}
                      className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-md p-4 rounded-2xl text-xs leading-relaxed ${
                          isAdmin
                            ? 'bg-saffron-600 text-white rounded-br-none shadow-sm'
                            : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm'
                        }`}
                      >
                        <p>{msg.text}</p>
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 px-1">
                        {isAdmin ? msg.senderName || 'Admin Support' : msg.senderName || selectedTicket.userPhone || selectedTicket.phone} •{' '}
                        {new Date(msg.createdAt || msg.sentAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Reply Input Bar */}
              <form onSubmit={handleSendReply} className="p-4 border-t border-slate-200 bg-white flex items-center space-x-2">
                <input
                  type="text"
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  placeholder="Type an official admin response to mother..."
                  className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-saffron-500"
                />
                <button
                  type="submit"
                  disabled={sendingReply}
                  className="px-4 py-2.5 rounded-xl font-bold text-xs bg-saffron-600 hover:bg-saffron-700 text-white flex items-center space-x-1 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{sendingReply ? 'Sending...' : 'Reply'}</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8">
              <MessageSquare className="w-12 h-12 mb-2 text-slate-300" />
              <p className="text-sm font-semibold">Select a ticket from the left column to view message thread</p>
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
