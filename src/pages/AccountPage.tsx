import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Copy, LogOut } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  fetchMyMeasurements,
  fetchMyOrders,
  fetchMyQuotes,
  loadUserAddresses,
} from '../services/firestoreService';
import { CustomQuote, MeasurementRequest, OrderRequest, SavedAddress } from '../types/store';
import { formatINR, ORDER_STATUS_LABELS } from '../utils/format';

export const AccountPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, authReady, staffRole, signOut, wishlist, toast } = useStore();

  const [tab, setTab] = useState<'orders' | 'quotes' | 'measurements' | 'profile'>('orders');
  const [orders, setOrders] = useState<OrderRequest[]>([]);
  const [quotes, setQuotes] = useState<CustomQuote[]>([]);
  const [measurements, setMeasurements] = useState<MeasurementRequest[]>([]);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);

  useEffect(() => {
    if (authReady && !user) {
      navigate('/login?returnTo=/account', { replace: true });
    }
  }, [authReady, user, navigate]);

  useEffect(() => {
    if (!user) return;
    fetchMyOrders(user.uid).then(setOrders).catch(() => {});
    fetchMyQuotes(user.uid).then(setQuotes).catch(() => {});
    fetchMyMeasurements(user.uid).then(setMeasurements).catch(() => {});
    loadUserAddresses(user.uid).then(setAddresses).catch(() => {});
  }, [user]);

  if (!user) return null;

  return (
    <div className="pt-20 md:pt-24 pb-20 bg-white min-h-screen">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="pb-6 border-b border-[#E8E4DF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {user.photoURL ? (
              <img src={user.photoURL} alt={user.displayName || 'User'} referrerPolicy="no-referrer" className="w-12 h-12 rounded-full object-cover" />
            ) : (
              <div className="w-12 h-12 rounded-full bg-[#150B04] text-[#E8B48A] flex items-center justify-center font-bold">
                {(user.displayName || 'W')[0]}
              </div>
            )}
            <div>
              <h1 className="font-display font-extrabold text-[24px] sm:text-[28px] text-[#1A1A1A]">
                {user.displayName || 'Welland customer'}
              </h1>
              <p className="text-[13px] text-[#5C5550]">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {staffRole && (
              <Link to="/admin" className="px-4 py-2 rounded-full bg-[#E8B48A] text-[#150B04] text-[13px] font-semibold">
                Store Admin
              </Link>
            )}
            <button
              type="button"
              onClick={async () => {
                await signOut();
                navigate('/');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E8E4DF] text-[13px] font-medium hover:border-[#1A1A1A]"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign out
            </button>
          </div>
        </div>

        {/* Navigation tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-5 border-b border-[#E8E4DF]">
          {[
            { id: 'orders', label: `Orders (${orders.length})` },
            { id: 'quotes', label: `Custom Quotes (${quotes.length})` },
            { id: 'measurements', label: `Measurements (${measurements.length})` },
            { id: 'profile', label: 'Profile & UID' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`px-4 py-2 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors ${
                tab === item.id ? 'bg-[#1A1A1A] text-white' : 'bg-[#F7F5F2] text-[#1A1A1A] hover:bg-[#E8E4DF]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <Link to="/wishlist" className="px-4 py-2 rounded-full bg-[#F7F5F2] text-[#1A1A1A] text-[13px] font-medium whitespace-nowrap">
            Wishlist ({wishlist.length})
          </Link>
        </div>

        <div className="pt-8">
          {tab === 'orders' && (
            orders.length === 0 ? (
              <p className="text-[14px] text-[#5C5550]">No order requests submitted yet.</p>
            ) : (
              <div className="divide-y divide-[#E8E4DF]">
                {orders.map((o) => (
                  <Link key={o.requestId} to={`/orders/${o.requestId}`} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#F7F5F2]/60 px-3 -mx-3 rounded-lg transition-colors">
                    <div>
                      <p className="text-[15px] font-semibold text-[#1A1A1A] tabular-nums">{o.requestId}</p>
                      <p className="text-[13px] text-[#5C5550]">
                        {o.items.length} item(s) · PIN {o.pinCode} · {ORDER_STATUS_LABELS[o.status] ?? o.status}
                      </p>
                    </div>
                    <span className="text-[15px] font-semibold tabular-nums">
                      {formatINR(o.acceptedTotalPaise ?? o.estimatedSubtotalPaise)}
                    </span>
                  </Link>
                ))}
              </div>
            )
          )}

          {tab === 'quotes' && (
            quotes.length === 0 ? (
              <div className="space-y-3">
                <p className="text-[14px] text-[#5C5550]">No custom quotation requests yet.</p>
                <Link to="/custom" className="text-[14px] font-semibold underline underline-offset-4">Request a custom quote</Link>
              </div>
            ) : (
              <div className="divide-y divide-[#E8E4DF]">
                {quotes.map((q) => (
                  <div key={q.quoteId} className="py-5 space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-[#1A1A1A]">{q.itemType} · <span className="tabular-nums text-[13px] text-[#5C5550]">{q.quoteId}</span></p>
                      <span className="text-[12px] uppercase tracking-[0.06em] text-[#774424] font-semibold">{q.status}</span>
                    </div>
                    <p className="text-[13px] text-[#5C5550]">{q.dimensionsSummary} · {q.material} · {q.finish}</p>
                    {q.staffReply && (
                      <div className="mt-2 p-3 rounded-lg bg-[#F7F5F2] text-[13px] text-[#1A1A1A]">
                        <strong>Staff response:</strong> {q.staffReply}
                        {q.quotedPricePaise ? ` — Quoted ${formatINR(q.quotedPricePaise)}` : ''}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
          )}

          {tab === 'measurements' && (
            measurements.length === 0 ? (
              <div className="space-y-3">
                <p className="text-[14px] text-[#5C5550]">No site measurement appointments requested yet.</p>
                <Link to="/measurements" className="text-[14px] font-semibold underline underline-offset-4">Book a measurement</Link>
              </div>
            ) : (
              <div className="divide-y divide-[#E8E4DF]">
                {measurements.map((m) => (
                  <div key={m.measurementId} className="py-4 flex justify-between gap-4">
                    <div>
                      <p className="font-semibold text-[#1A1A1A]">{m.scope}</p>
                      <p className="text-[13px] text-[#5C5550]">{m.preferredDate} · {m.preferredSlot} · PIN {m.pinCode}</p>
                    </div>
                    <span className="text-[12px] uppercase font-semibold text-[#774424]">{m.status}</span>
                  </div>
                ))}
              </div>
            )
          )}

          {tab === 'profile' && (
            <div className="max-w-lg space-y-5 text-[14px]">
              <div className="p-5 rounded-xl bg-[#F7F5F2] space-y-2">
                <p className="text-[12px] font-medium text-[#5C5550]">Firebase Auth UID (for one-time owner admin setup)</p>
                <div className="flex items-center gap-2">
                  <code className="text-[12px] bg-white px-3 py-2 rounded border border-[#E8E4DF] flex-1 overflow-x-auto">{user.uid}</code>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(user.uid);
                      toast('UID copied', 'success');
                    }}
                    className="p-2 rounded border border-[#E8E4DF] bg-white hover:bg-[#F7F5F2]"
                    aria-label="Copy UID"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[12px] text-[#5C5550]">
                  Current role: <strong className="text-[#1A1A1A]">{staffRole || 'Customer'}</strong>
                </p>
              </div>
              {addresses.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">Saved addresses</h3>
                  {addresses.map((a) => (
                    <p key={a.id} className="text-[13px] text-[#5C5550]">{a.label}: {a.line1}, {a.city} {a.pinCode}</p>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
