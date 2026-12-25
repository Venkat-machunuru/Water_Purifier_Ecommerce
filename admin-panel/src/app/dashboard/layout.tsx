'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Droplets,
  ShoppingBag,
  Building2,
  Wrench,
  Package,
  LogOut,
  Radio,
} from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';

const NAV_ITEMS = [
  { href: '/dashboard/orders', label: 'Live Orders', icon: ShoppingBag },
  { href: '/dashboard/dealers', label: 'Dealer Approvals', icon: Building2 },
  { href: '/dashboard/service-desk', label: 'Service Desk', icon: Wrench },
  { href: '/dashboard/catalog', label: 'Product Catalog', icon: Package },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, loading, logout } = useAdminAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-sky-600 border-t-transparent" />
          <p className="text-sm font-medium text-slate-600">
            Connecting to Firestore Real-Time Stream...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="flex w-64 flex-col border-r border-slate-200 bg-white">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-white">
            <Droplets className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Califnco Aqua</p>
            <p className="text-xs text-slate-500">Admin Console</p>
          </div>
        </div>

        <div className="mx-4 mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
          <Radio className="h-3.5 w-3.5 animate-pulse" />
          <span>onSnapshot Live Sync Active</span>
        </div>

        <nav className="mt-4 flex-1 space-y-1 px-3">
          {NAV_ITEMS.map((item) => {
            const active = pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-sky-50 text-sky-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="mb-3">
            <p className="truncate text-xs font-semibold text-slate-900">
              {profile?.name || 'Administrator'}
            </p>
            <p className="truncate text-xs text-slate-500">{profile?.email}</p>
          </div>
          <button
            onClick={() => logout()}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto p-6 lg:p-8">{children}</main>
    </div>
  );
}
