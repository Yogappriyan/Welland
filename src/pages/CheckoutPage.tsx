import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { submitOrderRequest } from '../services/firestoreService';
import { createRefId, formatINR, isPinServiceable, isValidPinCode } from '../utils/format';

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user, cart, buyNowItem, setBuyNowItem, clearCart, settings, toast } = useStore();

  const isBuyNow = params.get('mode') === 'buy-now' && Boolean(buyNowItem);
  const items = useMemo(
    () => (isBuyNow && buyNowItem ? [buyNowItem] : cart),
    [isBuyNow, buyNowItem, cart]
  );

  const [requestId] = useState(() => createRefId('WLD'));
  const [name, setName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [includeAssembly, setIncludeAssembly] = useState(true);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  const subtotal = items.reduce((sum, i) => sum + i.unitPricePaise * i.quantity, 0);
  const deliveryFee = subtotal >= settings.freeDeliveryThresholdPaise ? 0 : settings.deliveryFeePaise;
  const assemblyFee = includeAssembly ? settings.assemblyFeePaise : 0;
  const estimatedTotal = subtotal + deliveryFee + assemblyFee;

  const pinValid = isValidPinCode(pinCode);
  const serviceable = isPinServiceable(pinCode, settings.serviceablePinPrefixes);

  if (confirmedId) {
    return (
      <div className="pt-28 pb-24 px-6 min-h-screen bg-white">
        <div className="max-w-lg mx-auto text-center space-y-5">
          <CheckCircle2 className="w-12 h-12 text-[#2D5A36] mx-auto" strokeWidth={1.6} />
          <h1 className="font-display font-extrabold text-3xl text-[#1A1A1A]">Request received</h1>
          <p className="text-[15px] text-[#5C5550] leading-relaxed">
            Your order request <strong className="text-[#1A1A1A] tabular-nums">{confirmedId}</strong> has been saved to Cloud Firestore with status <strong>Pending store review</strong>. No payment has been taken. Our team will verify stock, delivery serviceability and confirm the final total.
          </p>
          <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={`/orders/${confirmedId}`}
              className="px-6 py-3 rounded-full bg-[#1A1A1A] text-white text-[14px] font-medium"
            >
              View order status
            </Link>
            <Link
              to="/shop"
              className="px-6 py-3 rounded-full border border-[#1A1A1A] text-[#1A1A1A] text-[14px] font-medium"
            >
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="pt-28 pb-24 text-center px-6">
        <h1 className="font-display font-extrabold text-2xl">Nothing to check out yet</h1>
        <Link to="/shop" className="mt-5 inline-block px-6 py-2.5 rounded-full bg-[#1A1A1A] text-white text-sm font-medium">
          Return to shop
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      navigate(`/login?returnTo=${encodeURIComponent(isBuyNow ? '/checkout?mode=buy-now' : '/checkout')}`);
      return;
    }
    if (!pinValid) {
      setError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }
    if (name.trim().length < 2 || phone.trim().length < 8 || line1.trim().length < 5) {
      setError('Please fill in recipient name, phone number and street address.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await submitOrderRequest({
        requestId,
        customerName: name.trim(),
        customerEmail: user.email || '',
        customerPhone: phone.trim(),
        addressSnapshot: {
          line1: line1.trim(),
          ...(line2.trim() ? { line2: line2.trim() } : {}),
          city: city.trim() || 'India',
          state: stateName.trim() || 'IN',
          pinCode: pinCode.trim(),
        },
        items: items.map((i) => ({
          productId: i.productId,
          sku: i.sku,
          name: i.name,
          variantLabel: i.variantLabel,
          finish: i.finish,
          quantity: i.quantity,
          requestedUnitPricePaise: i.unitPricePaise,
          imageUrl: i.imageUrl,
          ...(i.configuration ? { configuration: i.configuration } : {}),
        })),
        includeAssembly,
        customerNotes: notes.trim(),
        estimatedSubtotalPaise: subtotal,
        isDemo: items.some((i) => Boolean(i.isSample)),
      });

      if (isBuyNow) setBuyNowItem(null);
      else clearCart();

      setConfirmedId(created.requestId);
      toast('Order request saved for store review.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save order request.';
      setError(`Could not submit order request: ${msg}. Your cart has been preserved.`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-20 md:pt-24 pb-20 bg-white min-h-screen">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10">
        <h1 className="font-display font-extrabold text-[30px] sm:text-[40px] text-[#1A1A1A] pb-6 border-b border-[#E8E4DF]">
          Checkout request
        </h1>

        {!user && (
          <div className="mt-6 p-4 rounded-xl border border-[#E8B48A] bg-[#F7F5F2] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-[14px] text-[#1A1A1A]">
              Google sign-in is required to submit a delivery request and track its review status.
            </p>
            <Link
              to={`/login?returnTo=${encodeURIComponent(isBuyNow ? '/checkout?mode=buy-now' : '/checkout')}`}
              className="px-5 py-2.5 rounded-full bg-[#1A1A1A] text-white text-[13px] font-medium whitespace-nowrap text-center"
            >
              Sign in with Google
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-6">
            <section className="space-y-4">
              <h2 className="text-[17px] font-semibold text-[#1A1A1A]">1. Delivery address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1 text-[13px]">
                  <span className="text-[#5C5550] block">Recipient name *</span>
                  <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E4DF]" />
                </label>
                <label className="space-y-1 text-[13px]">
                  <span className="text-[#5C5550] block">Mobile number *</span>
                  <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91" className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E4DF]" />
                </label>
              </div>
              <label className="space-y-1 text-[13px] block">
                <span className="text-[#5C5550] block">Flat, building, street *</span>
                <input required value={line1} onChange={(e) => setLine1(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E4DF]" />
              </label>
              <label className="space-y-1 text-[13px] block">
                <span className="text-[#5C5550] block">Landmark / apartment wing</span>
                <input value={line2} onChange={(e) => setLine2(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E4DF]" />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="space-y-1 text-[13px]">
                  <span className="text-[#5C5550] block">City *</span>
                  <input required value={city} onChange={(e) => setCity(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E4DF]" />
                </label>
                <label className="space-y-1 text-[13px]">
                  <span className="text-[#5C5550] block">State *</span>
                  <input required value={stateName} onChange={(e) => setStateName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E4DF]" />
                </label>
                <label className="space-y-1 text-[13px]">
                  <span className="text-[#5C5550] block">PIN code *</span>
                  <input
                    required
                    maxLength={6}
                    inputMode="numeric"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="560038"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E4DF] tabular-nums"
                  />
                </label>
              </div>
              {pinCode.length === 6 && !serviceable && (
                <p className="text-[12px] text-[#774424] bg-[#E8B48A]/20 p-3 rounded-lg">
                  This PIN code is outside our direct metro list. You may still submit the request as a delivery enquiry and our team will quote logistics.
                </p>
              )}
            </section>

            <section className="space-y-3 pt-4 border-t border-[#E8E4DF]">
              <h2 className="text-[17px] font-semibold text-[#1A1A1A]">2. Delivery &amp; installation</h2>
              <label className="flex items-start gap-3 p-4 rounded-xl border border-[#E8E4DF] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeAssembly}
                  onChange={(e) => setIncludeAssembly(e.target.checked)}
                  className="mt-1 accent-[#150B04]"
                />
                <span className="text-[13px]">
                  <strong className="text-[#1A1A1A] block">Add in-room carpenter assembly ({formatINR(settings.assemblyFeePaise)})</strong>
                  <span className="text-[#5C5550]">Recommended for beds, sliding wardrobes and entrance door fitting.</span>
                </span>
              </label>

              <label className="space-y-1 text-[13px] block">
                <span className="text-[#5C5550] block">Access notes (lift size, floor, gate timing)</span>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8E4DF]"
                />
              </label>
            </section>

            <section className="space-y-2 pt-4 border-t border-[#E8E4DF]">
              <h2 className="text-[17px] font-semibold text-[#1A1A1A]">3. Payment method</h2>
              <div className="p-4 rounded-xl border border-[#1A1A1A] bg-[#F7F5F2]/60 text-[13px]">
                <p className="font-semibold text-[#1A1A1A]">Payment on delivery (pending store acceptance)</p>
                <p className="text-[#5C5550] mt-1">
                  Starter Tier preview: no online card charge is collected. Submitting creates an idempotent Firestore order request ({requestId}). Staff re-verify prices, serviceability and stock before confirming.
                </p>
              </div>
            </section>

            {error && (
              <div role="alert" className="p-3.5 rounded-lg border border-red-200 bg-red-50 text-[13px] text-red-900">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-full bg-[#1A1A1A] text-white text-[14px] font-semibold hover:bg-neutral-800 disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Submitting request...' : `Submit order request · ${formatINR(estimatedTotal)}`}
            </button>
          </div>

          {/* Summary */}
          <aside className="lg:col-span-5 rounded-2xl bg-[#F7F5F2] p-6 space-y-5">
            <h2 className="text-[16px] font-semibold text-[#1A1A1A]">
              {isBuyNow ? 'Buy now item (cart preserved)' : `Order summary (${items.length})`}
            </h2>
            <div className="divide-y divide-[#E8E4DF]">
              {items.map((item) => (
                <div key={item.itemKey} className="py-3 flex gap-3">
                  <img src={item.imageUrl} alt={item.name} className="w-14 h-16 rounded-md object-cover shrink-0" />
                  <div className="flex-1 min-w-0 text-[13px]">
                    <p className="font-medium text-[#1A1A1A] truncate">{item.name}</p>
                    <p className="text-[#5C5550] text-[12px]">{item.variantLabel} × {item.quantity}</p>
                  </div>
                  <span className="text-[13px] font-semibold tabular-nums whitespace-nowrap">
                    {formatINR(item.unitPricePaise * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="space-y-1.5 text-[14px] pt-3 border-t border-[#E8E4DF]">
              <div className="flex justify-between">
                <span className="text-[#5C5550]">Subtotal</span>
                <span className="tabular-nums">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C5550]">Delivery</span>
                <span className="tabular-nums">{deliveryFee === 0 ? 'Free' : formatINR(deliveryFee)}</span>
              </div>
              {includeAssembly && (
                <div className="flex justify-between">
                  <span className="text-[#5C5550]">Assembly</span>
                  <span className="tabular-nums">{formatINR(assemblyFee)}</span>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t border-[#E8E4DF] font-bold text-[16px]">
                <span>Estimated total</span>
                <span className="tabular-nums">{formatINR(estimatedTotal)}</span>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
};
