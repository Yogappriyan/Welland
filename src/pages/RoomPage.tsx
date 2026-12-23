import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Product } from '../types/store';
import { buildCartItemKey, formatDimensions, formatINR } from '../utils/format';

export const RoomPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { rooms, products, addToCart, setCartOpen } = useStore();
  const room = rooms.find((r) => r.slug === slug) ?? rooms[0];

  const mappedItems = useMemo(() => {
    return room.hotspots
      .map((hs) => ({
        hs,
        product: products.find((p) => p.slug === hs.productSlug),
      }))
      .filter((entry): entry is { hs: typeof room.hotspots[0]; product: Product } => Boolean(entry.product));
  }, [room, products]);

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(() =>
    mappedItems.filter((m) => m.product.stock > 0).map((m) => m.product.slug)
  );
  const [activeNum, setActiveNum] = useState<number>(1);

  const toggleSelect = (pSlug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(pSlug) ? prev.filter((s) => s !== pSlug) : [...prev, pSlug]
    );
  };

  const selectedProducts = mappedItems
    .map((m) => m.product)
    .filter((p) => selectedSlugs.includes(p.slug) && p.stock > 0);
  const bundleTotal = selectedProducts.reduce((sum, p) => sum + p.pricePaise, 0);

  const handleAddSelected = () => {
    selectedProducts.forEach((p) => {
      const v = p.variants[0];
      if (!v) return;
      addToCart({
        itemKey: buildCartItemKey(p.id, v.sku),
        productId: p.id,
        slug: p.slug,
        name: p.name,
        sku: v.sku,
        variantLabel: v.label,
        finish: v.finish,
        colorHex: v.colorHex,
        imageUrl: v.imageUrl ?? p.images[0],
        unitPricePaise: v.pricePaise,
        quantity: 1,
        dimensionsLabel: formatDimensions(p.dimensions),
        isSample: p.isSample,
      });
    });
    setCartOpen(true);
  };

  return (
    <div className="pt-20 md:pt-24 pb-20 bg-white min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Room switcher tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-5 mb-6 border-b border-[#E8E4DF]">
          {rooms.map((r) => (
            <Link
              key={r.id}
              to={`/room/${r.slug}`}
              className={`px-4 py-2 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors ${
                r.slug === room.slug ? 'bg-[#1A1A1A] text-white' : 'bg-[#F7F5F2] text-[#1A1A1A] hover:bg-[#E8E4DF]'
              }`}
            >
              {r.name}
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Scene with accessible numbered hotspots */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#150B04]">
              <img src={room.imageUrl} alt={`${room.name} interior composition`} className="w-full h-full object-cover" />
              {mappedItems.map(({ hs, product }) => {
                const isActive = activeNum === hs.number;
                return (
                  <button
                    key={hs.number}
                    type="button"
                    onClick={() => setActiveNum(hs.number)}
                    aria-label={`Hotspot ${hs.number}: ${product.name}`}
                    style={{ left: `${hs.xPercent}%`, top: `${hs.yPercent}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-bold shadow-lg transition-transform duration-200 ${
                      isActive ? 'bg-[#E8B48A] text-[#150B04] scale-110 ring-4 ring-white/50' : 'bg-[#150B04]/85 text-white border border-white/60 hover:scale-105'
                    }`}
                  >
                    {hs.number}
                  </button>
                );
              })}
            </div>
            <p className="text-[12px] text-[#5C5550] mt-3">
              Select a numbered marker to highlight the matching piece in the room list.
            </p>
          </div>

          {/* Matching product checklist + Add selected to cart */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h1 className="font-display font-extrabold text-[28px] sm:text-[36px] tracking-[-0.02em] text-[#1A1A1A]">
                {room.name}: {room.headline}
              </h1>
              <p className="text-[14px] text-[#5C5550] mt-2 leading-relaxed">{room.description}</p>
            </div>

            <div className="divide-y divide-[#E8E4DF] border-t border-b border-[#E8E4DF]">
              {mappedItems.map(({ hs, product }) => {
                const checked = selectedSlugs.includes(product.slug);
                const isHighlighted = activeNum === hs.number;
                return (
                  <div
                    key={product.id}
                    onMouseEnter={() => setActiveNum(hs.number)}
                    className={`py-4 flex items-center gap-3.5 transition-colors ${isHighlighted ? 'bg-[#F7F5F2]/80 -mx-3 px-3 rounded-lg' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={product.stock <= 0}
                      onChange={() => toggleSelect(product.slug)}
                      aria-label={`Include ${product.name}`}
                      className="w-4 h-4 accent-[#150B04]"
                    />
                    <span className="w-6 h-6 rounded-full bg-[#150B04] text-[#E8B48A] text-[11px] font-bold flex items-center justify-center shrink-0">
                      {hs.number}
                    </span>
                    <img src={product.images[0]} alt={product.name} className="w-14 h-16 rounded-md object-cover bg-[#F7F5F2] shrink-0" />
                    <div className="flex-1 min-w-0">
                      <Link to={`/product/${product.slug}`} className="text-[14px] font-semibold text-[#1A1A1A] hover:text-[#774424] line-clamp-1">
                        {product.name}
                      </Link>
                      <p className="text-[12px] text-[#5C5550]">{product.primaryFinish}</p>
                    </div>
                    <span className="text-[14px] font-semibold tabular-nums whitespace-nowrap">
                      {formatINR(product.pricePaise)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-[15px]">
                <span className="text-[#5C5550]">Selected room total ({selectedProducts.length} pieces)</span>
                <span className="font-bold text-[#1A1A1A] tabular-nums">{formatINR(bundleTotal)}</span>
              </div>
              <button
                type="button"
                disabled={selectedProducts.length === 0}
                onClick={handleAddSelected}
                className="w-full py-3.5 rounded-full bg-[#1A1A1A] text-white text-[14px] font-medium hover:bg-neutral-800 disabled:opacity-40 transition-colors"
              >
                Add selected to cart
              </button>
              <Link
                to="/showroom"
                className="block text-center text-[13px] font-semibold underline underline-offset-4 decoration-neutral-400 hover:decoration-neutral-900"
              >
                Walk through this space in 3D
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
