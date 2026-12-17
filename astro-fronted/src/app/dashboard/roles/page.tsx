'use client';

import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Stethoscope,
  Sparkles,
  BookOpen,
  UserCog,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Pencil,
  Trash2,
} from 'lucide-react';
import { api } from '@/lib/api';

type StaffMember = {
  phone: string;
  name?: string;
  role: 'doctor' | 'astrologer' | 'course_master' | 'admin' | 'super_admin';
  assignedCourses?: string[];
  specialty?: string;
  updatedAt?: string;
};

type CourseItem = {
  id: string;
  title: string;
};

const ROLE_META: Record<
  string,
  { label: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  doctor: {
    label: 'Doctor',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: Stethoscope,
  },
  astrologer: {
    label: 'Astrologer',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    icon: Sparkles,
  },
  course_master: {
    label: 'Course Master',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    icon: BookOpen,
  },
  admin: {
    label: 'Admin',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: UserCog,
  },
  super_admin: {
    label: 'Super Admin',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
    icon: ShieldCheck,
  },
};

export default function RolesAndStaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form state
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'doctor' | 'astrologer' | 'course_master' | 'admin'>('doctor');
  const [specialty, setSpecialty] = useState('');
  const [assignedCourses, setAssignedCourses] = useState<string[]>([]);
  const [editingPhone, setEditingPhone] = useState<string | null>(null);

  const currentUser = api.getStoredUser();
  const isSuperAdmin = currentUser?.role === 'super_admin';

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [staffRes, coursesRes] = await Promise.all([
        api.listStaff(),
        api.listCourses(),
      ]);
      setStaff(staffRes?.data || []);
      setCourses(
        (coursesRes?.data || []).map((c: any) => ({
          id: String(c.id || c._id),
          title: String(c.title || c.name || c.id),
        }))
      );
    } catch (err: any) {
      setError(err?.message || 'Failed to load staff members');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setPhone('');
    setName('');
    setRole('doctor');
    setSpecialty('');
    setAssignedCourses([]);
    setEditingPhone(null);
  };

  const toggleCourse = (courseId: string) => {
    setAssignedCourses((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const cleanedPhone = phone.trim();
    if (!cleanedPhone) {
      setError('Phone number is required (e.g. +919876543210)');
      return;
    }
    if (role === 'course_master' && assignedCourses.length === 0) {
      setError('Select at least one course to assign to this Course Master.');
      return;
    }

    try {
      setSaving(true);
      await api.createStaff({
        phone: cleanedPhone,
        name: name.trim() || undefined,
        role,
        specialty: specialty.trim() || (role === 'doctor' ? 'gynecologist' : undefined),
        assignedCourses: role === 'course_master' ? assignedCourses : [],
      });
      setSuccess(
        editingPhone
          ? `Updated ${cleanedPhone} as ${ROLE_META[role]?.label || role}.`
          : `Created ${ROLE_META[role]?.label || role} account for ${cleanedPhone}. They can now log in via OTP.`
      );
      resetForm();
      await loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to save staff member');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (member: StaffMember) => {
    if (member.role === 'super_admin') return;
    setEditingPhone(member.phone);
    setPhone(member.phone);
    setName(member.name || '');
    setRole(member.role);
    setSpecialty(member.specialty || '');
    setAssignedCourses(Array.isArray(member.assignedCourses) ? member.assignedCourses : []);
    setError(null);
    setSuccess(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRevokeRole = async (member: StaffMember) => {
    if (!isSuperAdmin) {
      setError('Only Super Admin can revoke staff roles back to normal user.');
      return;
    }
    if (!window.confirm(`Remove staff access for ${member.name || member.phone} (${member.role})?`)) {
      return;
    }
    try {
      setError(null);
      setSuccess(null);
      await api.assignRole(member.phone, 'user', []);
      setSuccess(`Removed staff role for ${member.phone}.`);
      await loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to revoke staff role');
    }
  };

  const courseTitleMap = Object.fromEntries(courses.map((c) => [c.id, c.title]));

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-7 h-7 text-amber-600" />
            <span>Roles &amp; Staff Management</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Create Doctor, Astrologer, and Course Master accounts, and assign specific courses to Course Masters.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center gap-2 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center gap-2 text-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Create / Edit Staff Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-amber-600" />
            <span>{editingPhone ? `Edit Staff: ${editingPhone}` : 'Create / Assign Staff Role'}</span>
          </h2>
          {editingPhone && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Phone Number *
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={Boolean(editingPhone)}
              placeholder="+919876543210"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dr. Ananya Sharma"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Staff Role *
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as any)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="doctor">Doctor (Consultations &amp; Patient Care)</option>
              <option value="astrologer">Astrologer (Astrology Consultations)</option>
              <option value="course_master">Course Master (Assigned Course Content)</option>
              {isSuperAdmin && <option value="admin">Admin (Full Management)</option>}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {role === 'doctor' ? 'Doctor Category *' : 'Specialty / Title (Optional)'}
            </label>
            {role === 'doctor' ? (
              <select
                value={specialty || 'gynecologist'}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="gynecologist">Gynaecologist (OB-GYN)</option>
                <option value="ayurveda">Ayurvedic Physician</option>
                <option value="dietician">Nutrition &amp; Dietician</option>
                <option value="yoga">Prenatal Yoga Therapist</option>
                <option value="pediatrician">Pediatrician (Post-Natal)</option>
                <option value="general">General Support / Care</option>
              </select>
            ) : (
              <input
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder={role === 'astrologer' ? 'Vedic Jyotish' : 'Garbh Sanskar Lead'}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            )}
          </div>
        </div>

        {role === 'course_master' && (
          <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-4">
            <p className="text-xs font-semibold text-sky-900 mb-2">
              Assign Courses to Manage * ({assignedCourses.length} selected)
            </p>
            {courses.length === 0 ? (
              <p className="text-xs text-slate-500">No courses found. Create courses first.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {courses.map((course) => {
                  const checked = assignedCourses.includes(course.id);
                  return (
                    <label
                      key={course.id}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border cursor-pointer text-sm transition-colors ${
                        checked
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-sky-400'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCourse(course.id)}
                        className="accent-white"
                      />
                      <span className="truncate font-medium">{course.title}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold shadow-sm flex items-center gap-2 disabled:opacity-60"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{editingPhone ? 'Save Staff Changes' : 'Create / Assign Staff'}</span>
          </button>
        </div>
      </form>

      {/* Staff Directory Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-800">
            Active Staff Directory ({staff.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-10 flex items-center justify-center text-slate-500 gap-2 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-amber-600" />
            <span>Loading staff directory...</span>
          </div>
        ) : staff.length === 0 ? (
          <div className="p-10 text-center text-slate-500 text-sm">
            No staff accounts found yet. Use the form above to add Doctors, Astrologers, or Course Masters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-6 py-3 font-semibold">Staff Member</th>
                  <th className="px-6 py-3 font-semibold">Role</th>
                  <th className="px-6 py-3 font-semibold">Specialty / Scope</th>
                  <th className="px-6 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {staff.map((member) => {
                  const meta = ROLE_META[member.role] || ROLE_META.admin;
                  const Icon = meta.icon;
                  return (
                    <tr key={member.phone} className="hover:bg-slate-50/70">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-900">
                          {member.name || 'Unnamed Staff'}
                        </p>
                        <p className="text-xs text-slate-500">{member.phone}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${meta.badgeClass}`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{meta.label}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {member.role === 'course_master' ? (
                          <div className="flex flex-wrap gap-1.5">
                            {(member.assignedCourses || []).length > 0 ? (
                              (member.assignedCourses || []).map((cid) => (
                                <span
                                  key={cid}
                                  className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-800 border border-sky-200 text-xs font-medium"
                                >
                                  {courseTitleMap[cid] || cid}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-slate-400">No courses assigned</span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-600 text-xs">
                            {member.specialty || (member.role === 'doctor' ? 'Clinical Consultations' : member.role === 'astrologer' ? 'Astrology Consultations' : 'Full Portal Access')}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {member.role !== 'super_admin' && (
                          <button
                            onClick={() => handleEdit(member)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 border border-slate-200"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                        )}
                        {isSuperAdmin && member.role !== 'super_admin' && (
                          <button
                            onClick={() => handleRevokeRole(member)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 border border-red-200"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Revoke</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
