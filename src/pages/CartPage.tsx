import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, isPinServiceable, isValidPinCode } from '../utils/format';

export const CartPage: React.FC = () => {
  const { cart, cartSubtotalPaise, updateCartQty, removeFromCart, settings } = useStore();
  const [pin, setPin] = useState('');

  const pinChecked = pin.trim().length === 6;
  const pinValid = isValidPinCode(pin);
  const serviceable = isPinServiceable(pin, settings.serviceablePinPrefixes);
  const deliveryFee =
    cartSubtotalPaise >= settings.freeDeliveryThresholdPaise ? 0 : settings.deliveryFeePaise;

  return (
    <div className="pt-20 md:pt-24 pb-20 bg-white min-h-screen">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
        <h1 className="font-display font-extrabold text-[30px] sm:text-[40px] text-[#1A1A1A] pb-6 border-b border-[#E8E4DF]">
          Shopping cart
        </h1>

        {cart.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <p className="text-[17px] font-medium text-[#1A1A1A]">Your cart is currently empty.</p>
            <Link to="/shop" className="inline-block px-6 py-3 rounded-full bg-[#1A1A1A] text-white text-[14px] font-medium">
              Browse furniture
            </Link>
          </div>
        ) : (
          <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 divide-y divide-[#E8E4DF]">
              {cart.map((item) => (
                <div key={item.itemKey} className="py-5 flex gap-4 sm:gap-6">
                  <Link to={`/product/${item.slug}`} className="w-24 h-28 rounded-xl overflow-hidden bg-[#F7F5F2] shrink-0">
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <Link to={`/product/${item.slug}`} className="text-[16px] font-semibold text-[#1A1A1A] hover:text-[#774424]">
                        {item.name}
                      </Link>
                      <span className="text-[16px] font-semibold tabular-nums whitespace-nowrap">
                        {formatINR(item.unitPricePaise * item.quantity)}
                      </span>
                    </div>
                    <p className="text-[13px] text-[#5C5550] mt-1">{item.variantLabel} · {item.sku}</p>
                    <p className="text-[12px] text-[#8E8780] mt-0.5 tabular-nums">{item.dimensionsLabel}</p>
                    {item.configuration && Object.keys(item.configuration).length > 0 && (
                      <p className="text-[12px] text-[#774424] mt-1">
                        {Object.entries(item.configuration)
                          .map(([k, v]) => `${k}: ${String(v)}`)
                          .join(' · ')}
                      </p>
                    )}

                    <div className="mt-4 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#E8E4DF] rounded-full">
                        <button type="button" onClick={() => updateCartQty(item.itemKey, item.quantity - 1)} className="w-9 h-9 flex items-center justify-center">
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-[13px] font-medium tabular-nums">{item.quantity}</span>
                        <button type="button" onClick={() => updateCartQty(item.itemKey, item.quantity + 1)} className="w-9 h-9 flex items-center justify-center">
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.itemKey)}
                        className="inline-flex items-center gap-1.5 text-[13px] text-[#5C5550] hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4 rounded-2xl bg-[#F7F5F2] p-6 space-y-5">
              <h2 className="text-[16px] font-semibold text-[#1A1A1A]">Order estimate</h2>

              <div className="space-y-2 text-[14px]">
                <div className="flex justify-between">
                  <span className="text-[#5C5550]">Items subtotal</span>
                  <span className="tabular-nums font-medium">{formatINR(cartSubtotalPaise)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C5550]">Estimated delivery</span>
                  <span className="tabular-nums font-medium">
                    {deliveryFee === 0 ? 'Complimentary' : formatINR(deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#E8E4DF] text-[16px] font-bold">
                  <span>Estimated total</span>
                  <span className="tabular-nums">{formatINR(cartSubtotalPaise + deliveryFee)}</span>
                </div>
                <p className="text-[11px] text-[#5C5550]">
                  Includes {settings.gstPercent}% GST where applicable. Final total is confirmed by store staff after review.
                </p>
              </div>

              <div className="pt-2 space-y-1.5">
                <label className="text-[12px] font-medium text-[#1A1A1A] block">Check Indian PIN serviceability</label>
                <input
                  type="text"
                  maxLength={6}
                  inputMode="numeric"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 560038"
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E8E4DF] bg-white text-[14px] tabular-nums"
                />
                {pinChecked && (
                  <p className={`text-[12px] ${serviceable ? 'text-[#2D5A36]' : 'text-[#8C2B1E]'}`}>
                    {!pinValid
                      ? 'Enter a valid 6-digit Indian PIN code.'
                      : serviceable
                        ? 'Serviceable for standard Welland delivery.'
                        : 'Outside direct PIN zones — you can submit a delivery enquiry.'}
                  </p>
                )}
              </div>

              <Link
                to="/checkout"
                className="w-full h-12 rounded-full bg-[#1A1A1A] text-white text-[14px] font-semibold flex items-center justify-center hover:bg-neutral-800 transition-colors"
              >
                Proceed to checkout
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};
