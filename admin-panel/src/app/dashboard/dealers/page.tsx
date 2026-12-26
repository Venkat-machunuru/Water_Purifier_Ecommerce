'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Check, X, Building2 } from 'lucide-react';
import {
  subscribeToDealers,
  updateDealerStatus,
} from '@/services/adminFirestoreService';
import type { DealerStatus, UserProfile } from '@shared/models';

type TabFilter = 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED';

function formatCreatedDate(value: unknown): string | null {
  if (!value) return null;
  let d: Date | null = null;
  if (typeof value === 'number') d = new Date(value);
  else if (typeof value === 'string') d = new Date(value);
  else if (
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    d = (value as { toDate: () => Date }).toDate();
  }
  return d && !Number.isNaN(d.getTime())
    ? d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : null;
}

export default function DealersDashboardPage() {
  const [dealers, setDealers] = useState<UserProfile[]>([]);
  const [tab, setTab] = useState<TabFilter>('ALL');
  const [loading, setLoading] = useState(true);
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeToDealers(
      (data) => {
        setDealers(data);
        setError(null);
        setLoading(false);
      },
      (err) => {
        setError(err.message || 'Failed to load dealer applications.');
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    if (tab === 'ALL') return dealers;
    return dealers.filter((d) => d.dealerStatus === tab);
  }, [dealers, tab]);

  const handleAction = async (
    dealer: UserProfile,
    status: Exclude<DealerStatus, null>
  ) => {
    setUpdatingUid(dealer.uid);
    setError(null);
    try {
      await updateDealerStatus(dealer, status);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update dealer status.'
      );
    } finally {
      setUpdatingUid(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dealer Approval Queue</h1>
        <p className="text-sm text-slate-500">
          Approving a dealer updates Firestore live and unlocks wholesale pricing & MOQ bulk checkout on their phone immediately.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as TabFilter[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === t
                ? 'bg-sky-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t} (
            {t === 'ALL'
              ? dealers.length
              : dealers.filter((d) => d.dealerStatus === t).length}
            )
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {loading ? (
          <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading dealer accounts...
          </div>
        ) : filtered.length === 0 ? (
          <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No dealers found in this filter.
          </div>
        ) : (
          filtered.map((dealer) => (
            <div
              key={dealer.uid}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">
                        {dealer.businessName || 'Unnamed Dealership'}
                      </h3>
                      <p className="text-xs text-slate-500">{dealer.name}</p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      dealer.dealerStatus === 'APPROVED'
                        ? 'bg-emerald-100 text-emerald-700'
                        : dealer.dealerStatus === 'REJECTED'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {dealer.dealerStatus || 'PENDING'}
                  </span>
                </div>

                <div className="mt-4 space-y-1 text-xs text-slate-600">
                  <p>
                    <span className="font-semibold text-slate-700">GSTIN:</span>{' '}
                    <span className="font-mono">{dealer.gstNumber || 'N/A'}</span>
                  </p>
                  <p>
                    <span className="font-semibold text-slate-700">Email:</span>{' '}
                    {dealer.email}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-700">Phone:</span>{' '}
                    {dealer.phone}
                  </p>
                  {formatCreatedDate(dealer.createdAt) && (
                    <p>
                      <span className="font-semibold text-slate-700">Applied:</span>{' '}
                      {formatCreatedDate(dealer.createdAt)}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
                <button
                  disabled={
                    updatingUid === dealer.uid || dealer.dealerStatus === 'APPROVED'
                  }
                  onClick={() => handleAction(dealer, 'APPROVED')}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-40"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Approve Dealer</span>
                </button>
                <button
                  disabled={
                    updatingUid === dealer.uid || dealer.dealerStatus === 'REJECTED'
                  }
                  onClick={() => handleAction(dealer, 'REJECTED')}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-40"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Reject</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
