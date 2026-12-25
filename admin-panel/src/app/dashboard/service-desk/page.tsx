'use client';

import React, { useEffect, useState } from 'react';
import { Wrench, UserCheck } from 'lucide-react';
import {
  subscribeToServiceBookings,
  updateServiceBooking,
} from '@/services/adminFirestoreService';
import type { ServiceBooking, ServiceStatus } from '@shared/models';

const SERVICE_STATUSES: ServiceStatus[] = [
  'OPEN',
  'ASSIGNED',
  'IN_PROGRESS',
  'COMPLETED',
];

export default function ServiceDeskPage() {
  const [tickets, setTickets] = useState<ServiceBooking[]>([]);
  const [techInputs, setTechInputs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeToServiceBookings(
      (data) => {
        setTickets(data);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return () => unsub();
  }, []);

  const handleUpdate = async (
    ticket: ServiceBooking,
    nextStatus: ServiceStatus
  ) => {
    const techName =
      techInputs[ticket.ticketId]?.trim() || ticket.technicianName || 'Ramesh Kumar';
    await updateServiceBooking(ticket, {
      status: nextStatus,
      technicianName: techName,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Service Desk Tickets</h1>
        <p className="text-sm text-slate-500">
          Assign technicians and update RO installation, repair, filter change, and AMC bookings in real time.
        </p>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading service bookings...
          </div>
        ) : tickets.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No service bookings submitted yet.
          </div>
        ) : (
          tickets.map((ticket) => (
            <div
              key={ticket.ticketId}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:flex-row lg:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-sky-700">
                    {ticket.ticketId}
                  </span>
                  <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700">
                    {ticket.serviceType}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {ticket.status}
                  </span>
                </div>
                <p className="font-semibold text-slate-900">
                  {ticket.productModel} — {ticket.userName} ({ticket.userPhone})
                </p>
                <p className="text-xs text-slate-500">
                  Slot: {ticket.preferredDate} ({ticket.timeSlot}) •{' '}
                  {ticket.address?.fullAddress}
                </p>
                {ticket.notes && (
                  <p className="text-xs italic text-slate-500">
                    Note: {ticket.notes}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <UserCheck className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Technician name"
                    value={
                      techInputs[ticket.ticketId] ?? ticket.technicianName ?? ''
                    }
                    onChange={(e) =>
                      setTechInputs((prev) => ({
                        ...prev,
                        [ticket.ticketId]: e.target.value,
                      }))
                    }
                    className="rounded-xl border border-slate-200 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-sky-500"
                  />
                </div>

                <select
                  value={ticket.status}
                  onChange={(e) =>
                    handleUpdate(ticket, e.target.value as ServiceStatus)
                  }
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none"
                >
                  {SERVICE_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => handleUpdate(ticket, 'ASSIGNED')}
                  className="flex items-center gap-1 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
                >
                  <Wrench className="h-3.5 w-3.5" />
                  <span>Assign</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
