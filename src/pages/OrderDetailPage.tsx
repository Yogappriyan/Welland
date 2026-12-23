import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { cancelMyOrderRequest, fetchOrderById } from '../services/firestoreService';
import { OrderRequest } from '../types/store';
import { formatINR, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from '../utils/format';

const TIMELINE_STEPS = ['pending_review', 'confirmed', 'in_production', 'ready', 'dispatched', 'delivered', 'installed'];

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, toast } = useStore();
  const [order, setOrder] = useState<OrderRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchOrderById(id)
      .then((res) => setOrder(res))
      .catch(() => setError('Unable to load this order. Ensure you are signed into the account that placed it.'))
      .finally(() => setLoading(false));
  }, [id, user]);

  const handleCancel = async () => {
    if (!order) return;
    try {
      await cancelMyOrderRequest(order.requestId);
      setOrder({ ...order, status: 'cancelled' });
      toast('Order request cancelled.', 'neutral');
    } catch {
      toast('Unable to cancel this request.', 'error');
    }
  };

  if (!user) {
    return (
      <div className="pt-28 pb-24 text-center px-6">
        <h1 className="font-display font-extrabold text-2xl">Sign in required</h1>
        <p className="text-[#5C5550] mt-2">Order details are private to the customer who submitted the request.</p>
        <Link to={`/login?returnTo=/orders/${id}`} className="mt-5 inline-block px-6 py-2.5 rounded-full bg-[#1A1A1A] text-white text-sm font-medium">
          Sign in with Google
        </Link>
      </div>
    );
  }

  if (loading) return <div className="pt-32 text-center text-[#5C5550]">Loading order...</div>;
  if (error || !order) {
    return (
      <div className="pt-28 pb-24 text-center px-6">
        <h1 className="font-display font-extrabold text-2xl">Order not found</h1>
        <p className="text-[#5C5550] mt-2">{error || 'This order request does not exist or belongs to another account.'}</p>
        <Link to="/account" className="mt-5 inline-block px-6 py-2.5 rounded-full bg-[#1A1A1A] text-white text-sm font-medium">
          Back to account
        </Link>
      </div>
    );
  }

  const currentIdx = TIMELINE_STEPS.indexOf(order.status);

  return (
    <div className="pt-20 md:pt-24 pb-20 bg-white min-h-screen">
      <div className="max-w-[960px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E8E4DF]">
          <div>
            <p className="text-[12px] text-[#5C5550] mb-1">Order reference</p>
            <h1 className="font-display font-extrabold text-[26px] sm:text-[34px] text-[#1A1A1A] tabular-nums">
              {order.requestId}
            </h1>
            <p className="text-[13px] text-[#5C5550] mt-1">
              {ORDER_STATUS_LABELS[order.status] ?? order.status} · {PAYMENT_STATUS_LABELS[order.paymentStatus] ?? order.paymentStatus}
            </p>
          </div>
          <div className="flex items-center gap-3 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#E8E4DF] text-[13px] font-medium hover:border-[#1A1A1A]"
            >
              <Printer className="w-4 h-4" /> Print summary
            </button>
            {order.status === 'pending_review' && (
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 rounded-full border border-red-200 text-red-800 text-[13px] font-medium hover:bg-red-50"
              >
                Cancel request
              </button>
            )}
          </div>
        </div>

        {/* Timeline */}
        {order.status !== 'cancelled' && (
          <div className="py-8 grid grid-cols-2 sm:grid-cols-7 gap-2 border-b border-[#E8E4DF]">
            {TIMELINE_STEPS.map((step, i) => {
              const reached = currentIdx >= i;
              return (
                <div key={step} className="space-y-1.5">
                  <div className={`h-1 rounded-full ${reached ? 'bg-[#150B04]' : 'bg-[#E8E4DF]'}`} />
                  <p className={`text-[11px] leading-tight ${reached ? 'font-semibold text-[#1A1A1A]' : 'text-[#8E8780]'}`}>
                    {ORDER_STATUS_LABELS[step]}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        <div className="py-8 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-7 divide-y divide-[#E8E4DF]">
            <h2 className="text-[15px] font-semibold pb-3">Requested items</h2>
            {order.items.map((item, idx) => (
              <div key={`${item.sku}-${idx}`} className="py-4 flex justify-between gap-4 text-[14px]">
                <div>
                  <p className="font-medium text-[#1A1A1A]">{item.name}</p>
                  <p className="text-[12px] text-[#5C5550]">{item.variantLabel} · {item.sku} · Qty {item.quantity}</p>
                </div>
                <span className="font-semibold tabular-nums whitespace-nowrap">
                  {formatINR((item.acceptedUnitPricePaise ?? item.requestedUnitPricePaise) * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="md:col-span-5 space-y-5 text-[13px]">
            <div className="p-5 rounded-xl bg-[#F7F5F2] space-y-2">
              <p className="font-semibold text-[#1A1A1A]">Delivery address</p>
              <p className="text-[#5C5550]">
                {order.customerName}
                <br />
                {order.addressSnapshot.line1}
                {order.addressSnapshot.line2 ? `, ${order.addressSnapshot.line2}` : ''}
                <br />
                {order.addressSnapshot.city}, {order.addressSnapshot.state} — {order.addressSnapshot.pinCode}
                <br />
                {order.customerPhone}
              </p>
            </div>
            <div className="p-5 rounded-xl border border-[#E8E4DF] space-y-2">
              <div className="flex justify-between">
                <span className="text-[#5C5550]">Requested subtotal</span>
                <span className="font-semibold tabular-nums">{formatINR(order.estimatedSubtotalPaise)}</span>
              </div>
              {order.acceptedTotalPaise !== undefined && (
                <div className="flex justify-between pt-2 border-t border-[#E8E4DF] text-[#1A1A1A] font-bold">
                  <span>Staff confirmed total</span>
                  <span className="tabular-nums">{formatINR(order.acceptedTotalPaise)}</span>
                </div>
              )}
              {order.staffNotes && (
                <p className="text-[12px] text-[#774424] pt-2 border-t border-[#E8E4DF]">
                  Store note: {order.staffNotes}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
