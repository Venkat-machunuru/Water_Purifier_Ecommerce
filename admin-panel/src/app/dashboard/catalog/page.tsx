'use client';

import React, { useEffect, useState } from 'react';
import { subscribeToProducts } from '@/services/adminFirestoreService';
import { formatINR } from '@shared/utils';
import type { Product } from '@shared/models';

export default function CatalogMonitorPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const unsub = subscribeToProducts(
      (data) => {
        setProducts(data);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return () => unsub();
  }, []);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Product Catalog ({products.length} Items)
          </h1>
          <p className="text-sm text-slate-500">
            Synced with Firestore products collection (Retail & Wholesale B2B tiers).
          </p>
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search SKU, name, category..."
          className="w-64 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-sky-500"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Retail</th>
                <th className="px-4 py-3">Wholesale (MOQ)</th>
                <th className="px-4 py-3">Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    Loading catalog...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No products found. Run <code>scripts/seed_products.py</code> to seed 52 products.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-10 w-10 rounded-lg border border-slate-200 object-cover"
                        />
                        <div>
                          <div className="font-semibold text-slate-900">{item.name}</div>
                          <div className="font-mono text-xs text-slate-400">{item.sku}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-700">
                      {item.category}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {formatINR(item.retailPrice)}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-emerald-700">
                      {formatINR(item.wholesalePrice)} (MOQ {item.minBulkQty})
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">{item.stock}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
