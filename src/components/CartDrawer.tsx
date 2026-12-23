import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, X, Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const {
    cart,
    cartCount,
    cartSubtotalPaise,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    toggleWishlist,
    settings,
  } = useStore();

  const qualifiesFreeDelivery = cartSubtotalPaise >= settings.freeDeliveryThresholdPaise;

  return (
    <>
      <div
        onClick={() => setCartOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          cartOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={`fixed top-0 right-0 bottom-0 w-full max-w-md bg-white z-[70] flex flex-col shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          cartOpen ? 'translate-x-0 opacity-100 pointer-events-auto' : 'translate-x-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="px-6 py-5 border-b border-[#E8E4DF] flex items-center justify-between">
          <div>
            <h2 className="text-[18px] font-semibold text-[#1A1A1A]">Your cart</h2>
            <p className="text-[13px] text-[#5C5550] tabular-nums">{cartCount} {cartCount === 1 ? 'item' : 'items'}</p>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
            className="w-10 h-10 rounded-full hover:bg-[#F7F5F2] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5 text-[#1A1A1A]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#E8E4DF]">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="text-[16px] font-medium text-[#1A1A1A]">Your cart is empty</p>
              <p className="text-[14px] text-[#5C5550] max-w-xs mx-auto">
                Explore doors, beds, sliding wardrobes and linen seating crafted for Indian rooms.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/shop');
                }}
                className="px-6 py-2.5 rounded-full bg-[#1A1A1A] text-white text-[14px] font-medium hover:bg-neutral-800 transition-colors"
              >
                Browse catalogue
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.itemKey} className="py-4 flex gap-4">
                <Link
                  to={`/product/${item.slug}`}
                  onClick={() => setCartOpen(false)}
                  className="w-20 h-24 rounded-lg overflow-hidden bg-[#F7F5F2] shrink-0"
                >
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={() => setCartOpen(false)}
                      className="text-[14px] font-semibold text-[#1A1A1A] hover:text-[#774424] leading-snug line-clamp-2"
                    >
                      {item.name}
                    </Link>
                    <span className="text-[14px] font-semibold text-[#1A1A1A] tabular-nums whitespace-nowrap">
                      {formatINR(item.unitPricePaise * item.quantity)}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#5C5550] mt-1 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0" style={{ backgroundColor: item.colorHex }} />
                    <span className="truncate">{item.variantLabel}</span>
                  </p>
                  <p className="text-[11px] text-[#5C5550] mt-0.5 tabular-nums">{item.sku} · {item.dimensionsLabel}</p>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#E8E4DF] rounded-full">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateCartQty(item.itemKey, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center text-[#1A1A1A] hover:bg-[#F7F5F2] rounded-l-full"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-[13px] font-medium tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateCartQty(item.itemKey, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center text-[#1A1A1A] hover:bg-[#F7F5F2] rounded-r-full"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          toggleWishlist(item.productId);
                          removeFromCart(item.itemKey);
                        }}
                        title="Save for later"
                        aria-label="Save for later"
                        className="p-2 text-[#5C5550] hover:text-[#1A1A1A] transition-colors"
                      >
                        <Heart className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.itemKey)}
                        aria-label="Remove item"
                        className="p-2 text-[#5C5550] hover:text-red-700 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="px-6 py-5 border-t border-[#E8E4DF] bg-[#F7F5F2]/60 space-y-4">
            <div className="space-y-1.5 text-[14px]">
              <div className="flex justify-between">
                <span className="text-[#5C5550]">Estimated subtotal</span>
                <span className="font-semibold text-[#1A1A1A] tabular-nums">{formatINR(cartSubtotalPaise)}</span>
              </div>
              <p className="text-[12px] text-[#5C5550]">
                {qualifiesFreeDelivery
                  ? 'Eligible for complimentary standard delivery on serviceable PIN codes.'
                  : `Standard delivery ${formatINR(settings.deliveryFeePaise)} (free over ${formatINR(settings.freeDeliveryThresholdPaise)}).`}
              </p>
              <p className="text-[11px] text-[#5C5550]">
                Illustrative prices include {settings.gstPercent}% GST. Final amounts are confirmed by staff after review.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/cart');
                }}
                className="py-3 rounded-full border border-[#1A1A1A] text-[#1A1A1A] text-[14px] font-medium hover:bg-white transition-colors"
              >
                View cart
              </button>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/checkout');
                }}
                className="py-3 rounded-full bg-[#1A1A1A] text-white text-[14px] font-medium hover:bg-neutral-800 transition-colors"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};
