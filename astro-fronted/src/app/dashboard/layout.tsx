'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { api } from '@/lib/api';
import { ShieldCheck, ArrowRight } from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const user = api.getStoredUser();
    if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
      // Force direct browser navigation to login page to avoid client-router hydration hangs
      window.location.href = '/login';
    } else {
      setAuthorized(true);
    }
  }, [router]);

  if (!authorized) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white p-4">
        <div className="max-w-md w-full bg-slate-800/80 border border-slate-700 rounded-3xl p-8 text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-purple-600 flex items-center justify-center mx-auto text-white shadow-lg">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-white">Admin Session Required</h2>
          <p className="text-sm text-slate-300">
            Authenticating your administrative privileges... Redirecting to login.
          </p>
          <div className="pt-2">
            <a
              href="/login"
              className="inline-flex items-center px-5 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white shadow-md transition"
            >
              <span>Go to Admin Login</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-y-auto min-h-screen">
        {children}
      </main>
    </div>
  );
}
