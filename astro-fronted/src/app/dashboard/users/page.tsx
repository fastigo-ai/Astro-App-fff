'use client';

import React, { useEffect, useState } from 'react';
import {
  Users,
  Shield,
  ShieldCheck,
  CheckCircle,
  XCircle,
  Plus,
  Search,
  Sparkles,
  Eye,
  Calendar,
  Baby,
  Heart,
  MapPin,
  X,
  CreditCard,
  Filter,
  Stethoscope,
  Phone,
  Clock,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import Header from '@/components/Header';
import { api } from '@/lib/api';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export default function UsersManagementPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [birthMonthFilter, setBirthMonthFilter] = useState('all');
  const [subFilter, setSubFilter] = useState('all');

  const [selectedUserDetails, setSelectedUserDetails] = useState<any | null>(null);
  const [roleModalUser, setRoleModalUser] = useState<any | null>(null);
  const [newRole, setNewRole] = useState<'user' | 'admin' | 'super_admin'>('admin');
  const [grantModalUser, setGrantModalUser] = useState<any | null>(null);
  const [grantMonths, setGrantMonths] = useState(6);

  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const isSuperAdmin = currentUser?.role === 'super_admin';

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getUsers();
      if (res && res.data) {
        setUsers(res.data);
      }
    } catch (err: any) {
      console.error('[loadUsers error]:', err);
      setError(err.message || 'Failed to load users from backend. Please re-login or check connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentUser(api.getStoredUser());
    loadUsers();
  }, []);

  const handleAssignRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleModalUser) return;

    try {
      await api.assignRole(roleModalUser.phone, newRole);
      setRoleModalUser(null);
      loadUsers();
    } catch (err: any) {
      alert(err.message || 'Failed to update role');
    }
  };

  const handleGrantSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!grantModalUser) return;

    try {
      await api.grantUser({
        phone: grantModalUser.phone,
        programId: 'sampurna_vedic_garbhsanskar',
        durationMonths: grantMonths,
        tierName: 'Admin Grant (Full Access)',
      });
      setGrantModalUser(null);
      loadUsers();
    } catch (err: any) {
      alert(err.message || 'Failed to grant subscription');
    }
  };

  const handleRevoke = async (phone: string) => {
    if (!confirm(`Are you sure you want to revoke active subscription for ${phone}?`)) return;
    try {
      await api.revokeUser(phone);
      loadUsers();
    } catch (err: any) {
      alert(err.message || 'Failed to revoke subscription');
    }
  };

  const filtered = users.filter((u) => {
    const s = searchTerm.toLowerCase();
    const matchSearch =
      (u.name || '').toLowerCase().includes(s) ||
      (u.phone || '').includes(s) ||
      (u.city || '').toLowerCase().includes(s) ||
      (u.state || '').toLowerCase().includes(s) ||
      (u.dob || '').toLowerCase().includes(s) ||
      (u.birth_month_name || '').toLowerCase().includes(s) ||
      (u.stage || '').toLowerCase().includes(s) ||
      (u.doctorName || '').toLowerCase().includes(s) ||
      (u.partnerName || '').toLowerCase().includes(s);

    const matchStage =
      stageFilter === 'all'
        ? true
        : stageFilter === 'pregnant'
        ? u.stage === 'pregnant' || !u.stage
        : u.stage === stageFilter;

    const matchBirthMonth =
      birthMonthFilter === 'all'
        ? true
        : String(u.birth_month) === birthMonthFilter ||
          (u.birth_month_name || '').toLowerCase() === birthMonthFilter.toLowerCase();

    const matchSub =
      subFilter === 'all'
        ? true
        : subFilter === 'active'
        ? !!u.hasActiveSubscription
        : !u.hasActiveSubscription;

    return matchSearch && matchStage && matchBirthMonth && matchSub;
  });

  const getInitials = (name?: string, fallback = 'AP') => {
    if (!name) return fallback;
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  const formatDateDisplay = (dateStr?: string) => {
    if (!dateStr) return 'Not recorded';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="flex-1 pb-16">
      <Header
        title="Users & Profile Journey Management"
        subtitle="View registered mothers, full birth months, journey timelines, and grant subscriptions."
      />

      <div className="p-8 max-w-7xl mx-auto space-y-6">
        {/* Search & Filter Toolbar */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Search by name, phone, birth month, city, doctor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 transition"
              />
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center space-x-1.5 bg-slate-50 px-3 py-1.5 rounded-2xl border border-slate-200">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Stage:</span>
                <select
                  value={stageFilter}
                  onChange={(e) => setStageFilter(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-slate-700 outline-none cursor-pointer"
                >
                  <option value="all">All Stages</option>
                  <option value="pregnant">Pregnant (गर्भावस्था)</option>
                  <option value="planning">Planning (बीज/गर्भधान)</option>
                  <option value="bal_sanskar">Bal Sanskar (शिशु)</option>
                  <option value="delivered">Delivered (प्रसवोपरांत)</option>
                </select>
              </div>

              <div className="flex items-center space-x-1.5 bg-slate-50 px-3 py-1.5 rounded-2xl border border-slate-200">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Birth Month:</span>
                <select
                  value={birthMonthFilter}
                  onChange={(e) => setBirthMonthFilter(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-slate-700 outline-none cursor-pointer"
                >
                  <option value="all">All Months</option>
                  {MONTH_NAMES.map((m, idx) => (
                    <option key={m} value={String(idx + 1)}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center space-x-1.5 bg-slate-50 px-3 py-1.5 rounded-2xl border border-slate-200">
                <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Sub:</span>
                <select
                  value={subFilter}
                  onChange={(e) => setSubFilter(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-slate-700 outline-none cursor-pointer"
                >
                  <option value="all">All</option>
                  <option value="active">Active Plan</option>
                  <option value="trial">None / Trial</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 font-medium pt-2 border-t border-slate-100">
            <div className="flex items-center space-x-3">
              <div>
                Showing <span className="font-bold text-purple-700">{filtered.length}</span> of{' '}
                <span className="font-bold text-slate-800">{users.length}</span> verified accounts
              </div>
              <button
                onClick={loadUsers}
                disabled={loading}
                className="inline-flex items-center space-x-1 text-slate-500 hover:text-purple-700 font-semibold transition"
                title="Refresh user data"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-purple-600' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
            {(searchTerm || stageFilter !== 'all' || birthMonthFilter !== 'all' || subFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setStageFilter('all');
                  setBirthMonthFilter('all');
                  setSubFilter('all');
                }}
                className="text-[11px] text-purple-600 hover:text-purple-800 font-bold"
              >
                Clear all filters
              </button>
            )}
          </div>
        </div>

        {/* Error Alert Banner */}
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between text-xs shadow-xs">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={loadUsers}
                className="px-3 py-1.5 rounded-xl font-bold bg-rose-600 text-white hover:bg-rose-700 transition"
              >
                Retry
              </button>
              <button
                onClick={() => {
                  api.clearAuth();
                  window.location.href = '/login';
                }}
                className="px-3 py-1.5 rounded-xl font-semibold bg-white text-rose-700 border border-rose-300 hover:bg-rose-100 transition"
              >
                Re-login
              </button>
            </div>
          </div>
        )}

        {/* Users Table */}
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">User / Mother</th>
                  <th className="px-6 py-4">Birth Month & DOB</th>
                  <th className="px-6 py-4">Stage & Program Month</th>
                  <th className="px-6 py-4">Location & Health</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Subscription</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-slate-400">
                      Loading users list...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-slate-400">
                      No users matching search or filter query.
                    </td>
                  </tr>
                ) : (
                  filtered.map((user) => {
                    const role = user.role || 'user';
                    const hasActive = user.hasActiveSubscription;
                    const birthMonthDisplay =
                      user.birth_month_name ||
                      (user.birth_month ? MONTH_NAMES[Number(user.birth_month) - 1] : null);

                    return (
                      <tr key={user.phone || user._id} className="hover:bg-slate-50/80 transition">
                        {/* User / Mother Name */}
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-3">
                            {user.avatar ? (
                              <img
                                src={user.avatar}
                                alt={user.name || 'User'}
                                className="w-10 h-10 rounded-full object-cover border border-purple-200 shadow-xs"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                                {getInitials(user.name)}
                              </div>
                            )}
                            <div>
                              <div className="font-bold text-slate-900 text-sm">
                                {user.name || 'Astro Mother'}
                              </div>
                              <div className="text-slate-500 font-mono text-[11px] flex items-center space-x-1">
                                <Phone className="w-3 h-3 text-slate-400 inline" />
                                <span>{user.phone}</span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Birth Month & DOB */}
                        <td className="px-6 py-4">
                          {birthMonthDisplay ? (
                            <div>
                              <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200/80">
                                <Calendar className="w-3 h-3 mr-1 text-amber-600" />
                                {birthMonthDisplay}
                                {user.birth_month && (
                                  <span className="ml-1 text-[10px] text-amber-700 opacity-80">
                                    (M{user.birth_month})
                                  </span>
                                )}
                              </span>
                              <div className="text-[11px] text-slate-600 font-medium mt-1">
                                DOB: <span className="font-semibold text-slate-800">{user.dob}</span>
                                {user.age ? <span className="ml-1 text-slate-400">({user.age} yrs)</span> : null}
                              </div>
                            </div>
                          ) : user.dob ? (
                            <div>
                              <div className="font-semibold text-slate-800">DOB: {user.dob}</div>
                              <div className="text-[10px] text-slate-400">Month calculated on view</div>
                            </div>
                          ) : (
                            <span className="inline-flex items-center text-[11px] text-slate-400 font-medium italic">
                              DOB not recorded
                            </span>
                          )}
                        </td>

                        {/* Stage & Program Month */}
                        <td className="px-6 py-4">
                          <span
                            className={`capitalize font-bold text-[11px] px-2.5 py-1 rounded-lg border ${
                              user.stage === 'planning'
                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                : user.stage === 'bal_sanskar' || user.stage === 'delivered' || user.selected_module?.includes('bal')
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-purple-50 text-purple-700 border-purple-200'
                            }`}
                          >
                            {user.stage === 'bal_sanskar' || user.selected_module?.includes('bal')
                              ? 'Bal Sanskar (0-2 Yrs)'
                              : user.stage === 'planning'
                              ? 'Preconception (Planning)'
                              : 'Garbh Sanskar (Pregnancy)'}
                          </span>

                          {user.stage !== 'bal_sanskar' && !user.selected_module?.includes('bal') && user.stage !== 'planning' && user.confirmed_month ? (
                            <div className="text-xs font-bold text-slate-800 mt-1 flex items-center">
                              <Baby className="w-3 h-3 mr-1 text-purple-500" />
                              Month {user.confirmed_month} of 9
                              {user.remaining_months ? (
                                <span className="ml-1 text-[10px] font-normal text-slate-400">
                                  ({user.remaining_months}m left)
                                </span>
                              ) : null}
                            </div>
                          ) : null}

                          {user.stage !== 'bal_sanskar' && !user.selected_module?.includes('bal') && user.stage !== 'planning' && user.lmp_date && (
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              LMP: {formatDateDisplay(user.lmp_date)}
                            </div>
                          )}

                          {(user.stage === 'bal_sanskar' || user.selected_module?.includes('bal')) && user.baby_dob && (
                            <div className="text-[10px] text-emerald-700 mt-0.5">
                              Baby DOB: {formatDateDisplay(user.baby_dob)}
                            </div>
                          )}
                        </td>

                        {/* Location & Health */}
                        <td className="px-6 py-4 text-slate-600">
                          <div className="flex items-center space-x-1 font-medium text-slate-700">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{user.city ? `${user.city}, ${user.state || 'India'}` : 'Location unset'}</span>
                          </div>
                          {user.bloodGroup && (
                            <div className="mt-1">
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                Blood: {user.bloodGroup}
                              </span>
                            </div>
                          )}
                        </td>

                        {/* Role */}
                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              role === 'super_admin'
                                ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                : role === 'admin'
                                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {role}
                          </span>
                        </td>

                        {/* Subscription */}
                        <td className="px-6 py-4">
                          {hasActive ? (
                            <div>
                              <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-100 text-emerald-800">
                                <CheckCircle className="w-3.5 h-3.5 mr-1" /> Active
                              </span>
                              {user.activeSubscription?.planName && (
                                <div className="text-[10px] text-slate-500 font-medium mt-0.5 line-clamp-1 max-w-[130px]">
                                  {user.activeSubscription.planName}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-600">
                              <XCircle className="w-3 h-3 mr-1" /> None / Trial
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-right space-x-1.5 whitespace-nowrap">
                          {/* View Full Profile Modal */}
                          <button
                            onClick={() => setSelectedUserDetails(user)}
                            className="inline-flex items-center px-2.5 py-1.5 rounded-xl text-xs font-bold bg-purple-600 text-white hover:bg-purple-700 shadow-xs transition"
                            title="View Full Profile Details"
                          >
                            <Eye className="w-3.5 h-3.5 mr-1" />
                            View Details
                          </button>

                          {isSuperAdmin && (
                            <button
                              onClick={() => {
                                setRoleModalUser(user);
                                setNewRole(user.role || 'admin');
                              }}
                              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 transition"
                            >
                              Role
                            </button>
                          )}

                          {!hasActive ? (
                            <button
                              onClick={() => setGrantModalUser(user)}
                              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition"
                            >
                              Grant Sub
                            </button>
                          ) : (
                            <button
                              onClick={() => handleRevoke(user.phone)}
                              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition"
                            >
                              Revoke
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ================= USER DETAILS MODAL ================= */}
        {selectedUserDetails && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[90vh] overflow-y-auto">
              {/* Modal Top Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center space-x-4">
                  {selectedUserDetails.avatar ? (
                    <img
                      src={selectedUserDetails.avatar}
                      alt={selectedUserDetails.name || 'User'}
                      className="w-14 h-14 rounded-full object-cover border-2 border-purple-300 shadow-sm"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                      {getInitials(selectedUserDetails.name)}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="text-xl font-bold text-slate-900">
                        {selectedUserDetails.name || 'Astro Mother'}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          selectedUserDetails.role === 'super_admin'
                            ? 'bg-purple-100 text-purple-800'
                            : selectedUserDetails.role === 'admin'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {selectedUserDetails.role || 'user'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 font-mono mt-0.5">
                      Phone: <span className="font-bold text-slate-800">{selectedUserDetails.phone}</span> • ID:{' '}
                      {selectedUserDetails._id || selectedUserDetails.userId || 'N/A'}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedUserDetails(null)}
                  className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 4 Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. Mother & Personal Profile */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center space-x-2 text-purple-900 font-bold text-xs uppercase tracking-wider">
                    <Calendar className="w-4 h-4 text-purple-600" />
                    <span>Personal & Birth Details</span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">Date of Birth (DOB):</span>
                      <span className="font-bold text-slate-900">
                        {selectedUserDetails.dob || 'Not provided'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">Birth Month:</span>
                      <span className="font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-lg">
                        {selectedUserDetails.birth_month_name ||
                          (selectedUserDetails.birth_month
                            ? MONTH_NAMES[Number(selectedUserDetails.birth_month) - 1]
                            : 'Not set')}
                        {selectedUserDetails.birth_month ? ` (Month ${selectedUserDetails.birth_month})` : ''}
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">Age:</span>
                      <span className="font-semibold text-slate-800">
                        {selectedUserDetails.age ? `${selectedUserDetails.age} years old` : 'Not calculated'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">Blood Group:</span>
                      <span className="font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded">
                        {selectedUserDetails.bloodGroup ||
                          selectedUserDetails.mother_details?.bloodGroup ||
                          'Not recorded'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-500">Location:</span>
                      <span className="font-semibold text-slate-800">
                        {selectedUserDetails.city
                          ? `${selectedUserDetails.city}, ${selectedUserDetails.state || 'India'}`
                          : 'Not set'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. Pregnancy & Life Stage Details */}
                <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-200 space-y-3">
                  <div className="flex items-center space-x-2 text-purple-900 font-bold text-xs uppercase tracking-wider">
                    <Baby className="w-4 h-4 text-purple-600" />
                    <span>Pregnancy & Journey Status</span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between items-center py-1 border-b border-purple-100">
                      <span className="text-slate-500">Current Program / Stage:</span>
                      <span className="font-bold text-purple-700 capitalize">
                        {selectedUserDetails.stage === 'bal_sanskar' || selectedUserDetails.selected_module?.includes('bal')
                          ? 'Bal Sanskar (0-2 Yrs)'
                          : selectedUserDetails.stage === 'planning'
                          ? 'Preconception (Planning)'
                          : 'Garbh Sanskar (Pregnancy)'}
                      </span>
                    </div>

                    {selectedUserDetails.stage === 'bal_sanskar' || selectedUserDetails.selected_module?.includes('bal') ? (
                      <>
                        <div className="flex justify-between items-center py-1 border-b border-purple-100">
                          <span className="text-slate-500">Baby Birth Date (DOB):</span>
                          <span className="font-semibold text-slate-800">
                            {selectedUserDetails.baby_dob ? formatDateDisplay(selectedUserDetails.baby_dob) : 'Not Provided'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-1">
                          <span className="text-slate-500">Child Age Group:</span>
                          <span className="font-semibold text-emerald-700">0 - 24 Months</span>
                        </div>
                      </>
                    ) : selectedUserDetails.stage === 'planning' ? (
                      <>
                        <div className="flex justify-between items-center py-1 border-b border-purple-100">
                          <span className="text-slate-500">Planning Focus:</span>
                          <span className="font-semibold text-slate-800">
                            {selectedUserDetails.planning_timeline || 'Preconception Detox & Vitality'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-1">
                          <span className="text-slate-500">Status:</span>
                          <span className="font-semibold text-blue-700">Conception Preparation</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex justify-between items-center py-1 border-b border-purple-100">
                          <span className="text-slate-500">Current Pregnancy Month:</span>
                          <span className="font-bold text-slate-900">
                            {selectedUserDetails.confirmed_month
                              ? `Month ${selectedUserDetails.confirmed_month} of 9`
                              : 'Not Provided'}
                          </span>
                        </div>

                        <div className="flex justify-between items-center py-1 border-b border-purple-100">
                          <span className="text-slate-500">Remaining Months:</span>
                          <span className="font-semibold text-slate-800">
                            {selectedUserDetails.remaining_months
                              ? `${selectedUserDetails.remaining_months} Months remaining`
                              : 'Not Provided'}
                          </span>
                        </div>

                        <div className="flex justify-between items-center py-1 border-b border-purple-100">
                          <span className="text-slate-500">LMP Date:</span>
                          <span className="font-semibold text-slate-800">
                            {selectedUserDetails.lmp_date ? formatDateDisplay(selectedUserDetails.lmp_date) : 'Not Provided'}
                          </span>
                        </div>

                        <div className="flex justify-between items-center py-1">
                          <span className="text-slate-500">Expected Delivery (EDD):</span>
                          <span className="font-semibold text-slate-800">
                            {selectedUserDetails.edd_date ? formatDateDisplay(selectedUserDetails.edd_date) : 'Not Provided'}
                          </span>
                        </div>
                      </>
                    )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 3. Family & Medical Team */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center space-x-2 text-slate-800 font-bold text-xs uppercase tracking-wider">
                    <Heart className="w-4 h-4 text-rose-500" />
                    <span>Family & Medical Team</span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">Husband / Partner:</span>
                      <span className="font-bold text-slate-900">
                        {selectedUserDetails.partnerName ||
                          selectedUserDetails.father_details?.name ||
                          'Not registered'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">Consulting Doctor:</span>
                      <span className="font-bold text-slate-900">
                        {selectedUserDetails.doctorName ||
                          selectedUserDetails.doctor_details?.name ||
                          'Not assigned'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">Hospital / Clinic:</span>
                      <span className="font-semibold text-slate-800">
                        {selectedUserDetails.hospitalName ||
                          selectedUserDetails.doctor_details?.hospitalName ||
                          'Not registered'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-500">Preferred Language:</span>
                      <span className="font-bold text-purple-700 uppercase">
                        {selectedUserDetails.language === 'hi' ? 'Hindi (हिन्दी)' : 'English (en)'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 4. Subscription & Financials */}
                <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200 space-y-3">
                  <div className="flex items-center space-x-2 text-emerald-950 font-bold text-xs uppercase tracking-wider">
                    <CreditCard className="w-4 h-4 text-emerald-600" />
                    <span>Subscription Status</span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between items-center py-1 border-b border-emerald-100">
                      <span className="text-slate-500">Plan Status:</span>
                      <span
                        className={`font-bold px-2 py-0.5 rounded ${
                          selectedUserDetails.hasActiveSubscription
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {selectedUserDetails.hasActiveSubscription ? 'Active Premium' : 'Trial / None'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-1 border-b border-emerald-100">
                      <span className="text-slate-500">Active Program:</span>
                      <span className="font-semibold text-slate-900">
                        {selectedUserDetails.activeSubscription?.planName ||
                          selectedUserDetails.last_subscribed_program ||
                          'No Active Plan'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-1 border-b border-emerald-100">
                      <span className="text-slate-500">Plan Expiry:</span>
                      <span className="font-semibold text-slate-800">
                        {selectedUserDetails.activeSubscription?.expiresAt
                          ? formatDateDisplay(selectedUserDetails.activeSubscription.expiresAt)
                          : 'N/A'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-500">Total Spent:</span>
                      <span className="font-bold text-emerald-700 text-sm">
                        ₹{selectedUserDetails.totalSpent || 0}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons inside Modal */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                <div className="space-x-2">
                  {!selectedUserDetails.hasActiveSubscription ? (
                    <button
                      onClick={() => {
                        setGrantModalUser(selectedUserDetails);
                        setSelectedUserDetails(null);
                      }}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition"
                    >
                      Grant Full Subscription
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        handleRevoke(selectedUserDetails.phone);
                        setSelectedUserDetails(null);
                      }}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition"
                    >
                      Revoke Subscription
                    </button>
                  )}

                  {isSuperAdmin && (
                    <button
                      onClick={() => {
                        setRoleModalUser(selectedUserDetails);
                        setNewRole(selectedUserDetails.role || 'admin');
                        setSelectedUserDetails(null);
                      }}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 transition"
                    >
                      Change Role
                    </button>
                  )}
                </div>

                <button
                  onClick={() => setSelectedUserDetails(null)}
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Role Assignment Modal */}
        {roleModalUser && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
              <h3 className="text-lg font-bold text-slate-900">Assign Account Role</h3>
              <p className="text-xs text-slate-500">
                Change access privileges for account{' '}
                <span className="font-mono text-slate-700">{roleModalUser.phone}</span>.
              </p>

              <form onSubmit={handleAssignRole} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Select Role</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                  >
                    <option value="user">User (Normal Mother / Customer)</option>
                    <option value="admin">Admin (LMS & Operations Staff)</option>
                    <option value="super_admin">Super Admin (Master Authority)</option>
                  </select>
                </div>

                <div className="pt-2 border-t border-slate-200 flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setRoleModalUser(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    Confirm Role
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Grant Subscription Modal */}
        {grantModalUser && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
              <h3 className="text-lg font-bold text-slate-900">Grant Subscription Override</h3>
              <p className="text-xs text-slate-500">
                Grant full premium Garbh Sanskar access to{' '}
                <span className="font-mono text-slate-700">{grantModalUser.phone}</span>.
              </p>

              <form onSubmit={handleGrantSubscription} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Duration (Months)</label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={grantMonths}
                    onChange={(e) => setGrantMonths(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                  />
                </div>

                <div className="pt-2 border-t border-slate-200 flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setGrantModalUser(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    Grant Access
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
