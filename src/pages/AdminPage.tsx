import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Package, Layers, ShoppingCart, MessageSquare, Settings, LayoutDashboard } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FIREBASE_META } from '../lib/firebase';
import {
  adminFetchAllOrders,
  adminFetchMeasurements,
  adminFetchQuotes,
  adminImportSampleCatalogue,
  adminReplyQuote,
  adminSaveProduct,
  adminSaveSettings,
  adminSaveSlide,
  adminUpdateMeasurement,
  adminUpdateOrder,
} from '../services/firestoreService';
import {
  CustomQuote,
  HeroSlide,
  MeasurementRequest,
  OrderRequest,
  OrderStatus,
  PaymentStatus,
  Product,
  PublicStoreSettings,
} from '../types/store';
import { formatINR, ORDER_STATUS_LABELS } from '../utils/format';

type AdminTab = 'overview' | 'products' | 'merchandising' | 'orders' | 'enquiries' | 'settings';

export const AdminPage: React.FC = () => {
  const { user, authReady, staffRole, products, slides, settings, refreshCatalogue, toast } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<OrderRequest[]>([]);
  const [quotes, setQuotes] = useState<CustomQuote[]>([]);
  const [measurements, setMeasurements] = useState<MeasurementRequest[]>([]);
  const [seeding, setSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState<string | null>(null);
  const [editingProd, setEditingProd] = useState<Product | null>(null);
  const [settingsDraft, setSettingsDraft] = useState<PublicStoreSettings>(settings);
  const [slideDrafts, setSlideDrafts] = useState<HeroSlide[]>(slides);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  useEffect(() => {
    setSlideDrafts(slides);
  }, [slides]);

  useEffect(() => {
    if (!staffRole) return;
    adminFetchAllOrders().then(setOrders).catch(() => {});
    adminFetchQuotes().then(setQuotes).catch(() => {});
    adminFetchMeasurements().then(setMeasurements).catch(() => {});
  }, [staffRole]);

  // Locked state if not authenticated or missing /staff/{uid} role
  if (!authReady) {
    return <div className="pt-32 text-center text-[#5C5550]">Checking store access...</div>;
  }

  if (!user || !staffRole) {
    return (
      <div className="pt-28 pb-24 px-6 bg-white min-h-screen">
        <div className="max-w-lg mx-auto rounded-2xl border border-[#E8E4DF] p-8 space-y-5">
          <div className="w-11 h-11 rounded-full bg-[#150B04] text-[#E8B48A] flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-display font-extrabold text-2xl text-[#1A1A1A]">
            Store dashboard locked
          </h1>
          <p className="text-[14px] text-[#5C5550] leading-relaxed">
            For security, Welland never grants admin access to the first visitor or via client-side flags. Only verified accounts listed in Firestore <code className="bg-[#F7F5F2] px-1.5 py-0.5 rounded">/staff/{'{uid}'}</code> may open this dashboard.
          </p>

          {!user ? (
            <Link
              to="/login?returnTo=/admin"
              className="inline-block px-6 py-2.5 rounded-full bg-[#1A1A1A] text-white text-[14px] font-medium"
            >
              Sign in with Google
            </Link>
          ) : (
            <div className="bg-[#F7F5F2] rounded-xl p-4 text-[12px] space-y-2 text-[#1A1A1A]">
              <p className="font-semibold">One-time owner setup</p>
              <ol className="list-decimal list-inside space-y-1 text-[#5C5550]">
                <li>Open Firebase Console for project <code>{FIREBASE_META.projectId}</code>.</li>
                <li>Select Firestore database <code>{FIREBASE_META.databaseId}</code>.</li>
                <li>Create document <code>staff/{user.uid}</code> with fields:</li>
              </ol>
              <pre className="bg-white border border-[#E8E4DF] p-2.5 rounded text-[11px] overflow-x-auto">
{`{
  "uid": "${user.uid}",
  "email": "${user.email || ''}",
  "role": "owner",
  "active": true
}`}
              </pre>
            </div>
          )}
        </div>
      </div>
    );
  }

  const canEditCatalogue = staffRole === 'owner' || staffRole === 'catalogue_editor';
  const canFulfill = staffRole === 'owner' || staffRole === 'fulfillment_staff';
  const isOwner = staffRole === 'owner';

  const realOrders = orders.filter((o) => !o.isDemo);
  const demoOrders = orders.filter((o) => o.isDemo);
  const collectedRevenue = realOrders
    .filter((o) => o.paymentStatus === 'paid_verified')
    .reduce((sum, o) => sum + (o.acceptedTotalPaise ?? o.estimatedSubtotalPaise), 0);
  const lowStock = products.filter((p) => p.stock <= 3);

  const handleSeed = async () => {
    setSeeding(true);
    setSeedResult(null);
    try {
      const res = await adminImportSampleCatalogue();
      setSeedResult(`Imported ${res.created} new product(s), preserved ${res.skipped} existing record(s).`);
      await refreshCatalogue();
      toast('Sample catalogue import completed.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Import failed', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'products', label: 'Products', icon: <Package className="w-4 h-4" /> },
    { id: 'merchandising', label: 'Merchandising', icon: <Layers className="w-4 h-4" /> },
    { id: 'orders', label: 'Orders & Stock', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'enquiries', label: 'Quotes & Visits', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="pt-16 md:pt-20 min-h-screen bg-[#F7F5F2]/50">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-5rem)]">
        {/* Sidebar */}
        <aside className="lg:col-span-3 xl:col-span-2 bg-white border-b lg:border-b-0 lg:border-r border-[#E8E4DF] p-4 sm:p-6">
          <div className="mb-5">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[#5C5550]">Role</p>
            <p className="text-[14px] font-semibold text-[#1A1A1A] capitalize">{staffRole.replace('_', ' ')}</p>
          </div>
          <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors ${
                  tab === item.id ? 'bg-[#150B04] text-[#E8B48A]' : 'text-[#5C5550] hover:bg-[#F7F5F2] hover:text-[#1A1A1A]'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 xl:col-span-10 p-5 sm:p-8 space-y-6">
          {tab === 'overview' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1A1A1A]">Store overview</h1>
                  <p className="text-[13px] text-[#5C5550]">Production and demo order requests are counted separately.</p>
                </div>
                {isOwner && (
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={handleSeed}
                    className="px-5 py-2.5 rounded-full bg-[#1A1A1A] text-white text-[13px] font-medium hover:bg-neutral-800 disabled:opacity-50"
                  >
                    {seeding ? 'Importing...' : 'Import sample catalogue'}
                  </button>
                )}
              </div>

              {seedResult && (
                <div className="p-3.5 rounded-lg bg-white border border-[#E8B48A] text-[13px] text-[#1A1A1A]">
                  {seedResult}
                </div>
              )}

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Production orders', value: String(realOrders.length) },
                  { label: 'Demo requests', value: String(demoOrders.length) },
                  { label: 'Verified revenue', value: formatINR(collectedRevenue) },
                  { label: 'Open quotes & visits', value: String(quotes.filter((q) => q.status === 'requested').length + measurements.filter((m) => m.status === 'requested').length) },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white rounded-xl border border-[#E8E4DF] p-5">
                    <p className="text-[12px] text-[#5C5550]">{kpi.label}</p>
                    <p className="text-[24px] font-bold text-[#1A1A1A] tabular-nums mt-1">{kpi.value}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-xl border border-[#E8E4DF] p-5">
                <h2 className="text-[15px] font-semibold mb-3">Low stock SKUs (≤ 3 units)</h2>
                {lowStock.length === 0 ? (
                  <p className="text-[13px] text-[#5C5550]">All visible SKUs are above threshold.</p>
                ) : (
                  <div className="divide-y divide-[#E8E4DF] text-[13px]">
                    {lowStock.slice(0, 8).map((p) => (
                      <div key={p.id} className="py-2.5 flex justify-between">
                        <span>{p.name} ({p.sku})</span>
                        <span className="font-semibold text-[#8C2B1E] tabular-nums">{p.stock} left</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {tab === 'products' && (
            <div className="space-y-4">
              <h1 className="font-display font-extrabold text-2xl">Products ({products.length})</h1>
              <div className="bg-white rounded-xl border border-[#E8E4DF] overflow-x-auto">
                <table className="w-full min-w-[700px] text-[13px] text-left">
                  <thead className="bg-[#F7F5F2] text-[#5C5550]">
                    <tr>
                      <th className="p-3.5">SKU</th>
                      <th className="p-3.5">Name</th>
                      <th className="p-3.5">Category</th>
                      <th className="p-3.5">Price</th>
                      <th className="p-3.5">Stock</th>
                      <th className="p-3.5">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E4DF]">
                    {products.slice(0, 40).map((p) => (
                      <tr key={p.id}>
                        <td className="p-3.5 tabular-nums text-[#5C5550]">{p.sku}</td>
                        <td className="p-3.5 font-medium">{p.name}</td>
                        <td className="p-3.5 capitalize">{p.categorySlug}</td>
                        <td className="p-3.5 tabular-nums">{formatINR(p.pricePaise)}</td>
                        <td className="p-3.5 tabular-nums">{p.stock}</td>
                        <td className="p-3.5">
                          {canEditCatalogue && (
                            <button
                              type="button"
                              onClick={() => setEditingProd(p)}
                              className="text-[#774424] font-semibold underline underline-offset-4"
                            >
                              Edit
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {editingProd && (
                <div className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
                    <h2 className="font-semibold text-[16px]">Edit product</h2>
                    <label className="block text-[12px] space-y-1">
                      <span>Name</span>
                      <input
                        value={editingProd.name}
                        onChange={(e) => setEditingProd({ ...editingProd, name: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-[#E8E4DF]"
                      />
                    </label>
                    <label className="block text-[12px] space-y-1">
                      <span>Price (INR rupees)</span>
                      <input
                        type="number"
                        value={Math.round(editingProd.pricePaise / 100)}
                        onChange={(e) => setEditingProd({ ...editingProd, pricePaise: Math.max(0, Number(e.target.value)) * 100 })}
                        className="w-full px-3 py-2 rounded border border-[#E8E4DF] tabular-nums"
                      />
                    </label>
                    <label className="flex items-center gap-2 text-[13px]">
                      <input
                        type="checkbox"
                        checked={editingProd.published}
                        onChange={(e) => setEditingProd({ ...editingProd, published: e.target.checked })}
                      />
                      Published on storefront
                    </label>
                    <div className="flex justify-end gap-2 pt-2">
                      <button type="button" onClick={() => setEditingProd(null)} className="px-4 py-2 rounded-full border border-[#E8E4DF] text-[13px]">
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminSaveProduct(editingProd);
                          await refreshCatalogue();
                          setEditingProd(null);
                          toast('Product saved to Firestore.', 'success');
                        }}
                        className="px-5 py-2 rounded-full bg-[#1A1A1A] text-white text-[13px] font-medium"
                      >
                        Save changes
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'merchandising' && (
            <div className="space-y-4">
              <h1 className="font-display font-extrabold text-2xl">Homepage showroom slides</h1>
              <div className="space-y-3">
                {slideDrafts.map((s, idx) => (
                  <div key={s.id} className="bg-white rounded-xl border border-[#E8E4DF] p-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                    <img src={s.imageUrl} alt={s.headline} className="sm:col-span-2 aspect-video rounded object-cover" />
                    <div className="sm:col-span-8 space-y-2 text-[13px]">
                      <input
                        value={s.headline}
                        onChange={(e) => {
                          const next = [...slideDrafts];
                          next[idx] = { ...s, headline: e.target.value };
                          setSlideDrafts(next);
                        }}
                        className="w-full px-3 py-1.5 rounded border border-[#E8E4DF] font-semibold"
                      />
                      <input
                        value={s.ctaHref}
                        onChange={(e) => {
                          const next = [...slideDrafts];
                          next[idx] = { ...s, ctaHref: e.target.value };
                          setSlideDrafts(next);
                        }}
                        className="w-full px-3 py-1.5 rounded border border-[#E8E4DF] text-[12px]"
                      />
                    </div>
                    <div className="sm:col-span-2 text-right">
                      {canEditCatalogue && (
                        <button
                          type="button"
                          onClick={async () => {
                            await adminSaveSlide(slideDrafts[idx]);
                            await refreshCatalogue();
                            toast(`Updated slide ${idx + 1}.`, 'success');
                          }}
                          className="px-4 py-2 rounded-full bg-[#1A1A1A] text-white text-[12px] font-medium"
                        >
                          Save slide
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-4">
              <h1 className="font-display font-extrabold text-2xl">Order requests ({orders.length})</h1>
              {orders.length === 0 ? (
                <p className="text-[14px] text-[#5C5550]">No customer order requests received yet.</p>
              ) : (
                <div className="space-y-3">
                  {orders.map((o) => (
                    <div key={o.requestId} className="bg-white rounded-xl border border-[#E8E4DF] p-5 space-y-3 text-[13px]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-bold tabular-nums text-[15px]">{o.requestId}</span>
                          <span className="text-[#5C5550] ml-2">{o.customerName} · PIN {o.pinCode}</span>
                          {o.isDemo && <span className="ml-2 text-[11px] uppercase text-[#774424] font-semibold">Demo</span>}
                        </div>
                        <span className="font-bold tabular-nums">{formatINR(o.acceptedTotalPaise ?? o.estimatedSubtotalPaise)}</span>
                      </div>

                      {canFulfill && (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E8E4DF]">
                          <select
                            defaultValue={o.status}
                            onChange={async (e) => {
                              await adminUpdateOrder(o.requestId, { status: e.target.value as OrderStatus });
                              setOrders((prev) => prev.map((x) => (x.requestId === o.requestId ? { ...x, status: e.target.value as OrderStatus } : x)));
                              toast(`Order ${o.requestId} updated.`, 'success');
                            }}
                            className="px-3 py-1.5 rounded border border-[#E8E4DF] bg-white"
                          >
                            {Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => (
                              <option key={k} value={k}>{v}</option>
                            ))}
                          </select>
                          <select
                            defaultValue={o.paymentStatus}
                            onChange={async (e) => {
                              await adminUpdateOrder(o.requestId, { paymentStatus: e.target.value as PaymentStatus });
                              toast('Payment status updated.', 'success');
                            }}
                            className="px-3 py-1.5 rounded border border-[#E8E4DF] bg-white"
                          >
                            <option value="cod_pending">Payment on delivery</option>
                            <option value="awaiting_acceptance">Awaiting price acceptance</option>
                            <option value="paid_verified">Paid (verified)</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'enquiries' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display font-extrabold text-xl mb-3">Custom quotes ({quotes.length})</h2>
                <div className="space-y-3">
                  {quotes.map((q) => (
                    <div key={q.quoteId} className="bg-white rounded-xl border border-[#E8E4DF] p-4 space-y-2 text-[13px]">
                      <div className="flex justify-between font-semibold">
                        <span>{q.itemType} · {q.quoteId}</span>
                        <span className="uppercase text-[11px] text-[#774424]">{q.status}</span>
                      </div>
                      <p className="text-[#5C5550]">{q.dimensionsSummary} · {q.material} · PIN {q.pinCode}</p>
                      <button
                        type="button"
                        onClick={async () => {
                          const reply = 'We have reviewed your opening dimensions and can craft this in our workshop. Estimated dispatch 21 days from approval.';
                          await adminReplyQuote(q.quoteId, { status: 'quoted', quotedPricePaise: 4500000, staffReply: reply });
                          setQuotes((prev) => prev.map((x) => (x.quoteId === q.quoteId ? { ...x, status: 'quoted', quotedPricePaise: 4500000, staffReply: reply } : x)));
                          toast('Sample quote reply sent.', 'success');
                        }}
                        className="text-[12px] font-semibold text-[#774424] underline underline-offset-4"
                      >
                        Send quoted response (₹45,000)
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="font-display font-extrabold text-xl mb-3">Measurement requests ({measurements.length})</h2>
                <div className="space-y-3">
                  {measurements.map((m) => (
                    <div key={m.measurementId} className="bg-white rounded-xl border border-[#E8E4DF] p-4 flex items-center justify-between gap-4 text-[13px]">
                      <div>
                        <p className="font-semibold">{m.scope}</p>
                        <p className="text-[#5C5550]">{m.preferredDate} · {m.preferredSlot} · PIN {m.pinCode}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminUpdateMeasurement(m.measurementId, 'confirmed', 'Slot confirmed by Welland coordinator.');
                          setMeasurements((prev) => prev.map((x) => (x.measurementId === m.measurementId ? { ...x, status: 'confirmed' } : x)));
                          toast('Measurement confirmed.', 'success');
                        }}
                        className="px-4 py-1.5 rounded-full bg-[#1A1A1A] text-white text-[12px]"
                      >
                        Confirm slot
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <div className="bg-white rounded-xl border border-[#E8E4DF] p-6 max-w-2xl space-y-4 text-[13px]">
              <h1 className="font-display font-extrabold text-2xl">Store settings</h1>
              <label className="block space-y-1">
                <span>Support email (leave empty to hide)</span>
                <input value={settingsDraft.supportEmail} onChange={(e) => setSettingsDraft({ ...settingsDraft, supportEmail: e.target.value })} className="w-full px-3 py-2 rounded border border-[#E8E4DF]" />
              </label>
              <label className="block space-y-1">
                <span>Support phone (leave empty to hide)</span>
                <input value={settingsDraft.supportPhone} onChange={(e) => setSettingsDraft({ ...settingsDraft, supportPhone: e.target.value })} className="w-full px-3 py-2 rounded border border-[#E8E4DF]" />
              </label>
              <label className="block space-y-1">
                <span>Showroom address (leave empty to hide)</span>
                <input value={settingsDraft.showroomAddress} onChange={(e) => setSettingsDraft({ ...settingsDraft, showroomAddress: e.target.value })} className="w-full px-3 py-2 rounded border border-[#E8E4DF]" />
              </label>
              <label className="block space-y-1">
                <span>Showroom hours</span>
                <input value={settingsDraft.showroomHours} onChange={(e) => setSettingsDraft({ ...settingsDraft, showroomHours: e.target.value })} className="w-full px-3 py-2 rounded border border-[#E8E4DF]" />
              </label>
              {isOwner && (
                <button
                  type="button"
                  onClick={async () => {
                    await adminSaveSettings(settingsDraft);
                    await refreshCatalogue();
                    toast('Settings updated in Firestore.', 'success');
                  }}
                  className="px-6 py-2.5 rounded-full bg-[#1A1A1A] text-white font-medium"
                >
                  Save public settings
                </button>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
