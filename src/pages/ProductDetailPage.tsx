import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, Scale, Box, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  BedConfigurator,
  DoorConfigurator,
  WardrobeConfigurator,
  WillItFitTool,
} from '../components/FurnitureConfigurators';
import { ProductCard } from '../components/ProductCard';
import { fetchProductReviews, submitRestockRequest } from '../services/firestoreService';
import { ProductReview } from '../types/store';
import {
  buildCartItemKey,
  createRefId,
  formatDimensions,
  formatINR,
} from '../utils/format';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const {
    products,
    wishlist,
    toggleWishlist,
    compareIds,
    toggleCompare,
    trackRecentlyViewed,
    addToCart,
    setCartOpen,
    setBuyNowItem,
    user,
    toast,
  } = useStore();

  const product = products.find((p) => p.slug === slug);
  const [variantIdx, setVariantIdx] = useState(0);
  const [activeImage, setActiveImage] = useState(0);
  const [unit, setUnit] = useState<'cm' | 'in'>('cm');
  const [config, setConfig] = useState<Record<string, string | number | boolean>>({});
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [restockSaving, setRestockSaving] = useState(false);

  useEffect(() => {
    setVariantIdx(0);
    setActiveImage(0);
    setConfig({});
    if (product) {
      document.title = `${product.name} | Welland`;
      trackRecentlyViewed(product.id);
      fetchProductReviews(product.id).then(setReviews).catch(() => {});
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [product, trackRecentlyViewed]);

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug)
      .slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <div className="pt-28 pb-24 text-center px-6">
        <h1 className="font-display font-extrabold text-3xl text-[#1A1A1A]">Piece not found</h1>
        <p className="text-[#5C5550] mt-2">This item may have been archived or moved.</p>
        <Link to="/shop" className="mt-6 inline-block px-6 py-2.5 rounded-full bg-[#1A1A1A] text-white text-sm font-medium">
          Browse catalogue
        </Link>
      </div>
    );
  }

  const selectedVariant = product.variants[variantIdx] ?? product.variants[0];
  const inStock = selectedVariant.stock > 0;
  const isSaved = wishlist.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const images = [selectedVariant.imageUrl ?? product.images[0], ...product.images].filter(
    (v, i, arr) => arr.indexOf(v) === i
  );

  const buildItem = () => ({
    itemKey: buildCartItemKey(product.id, selectedVariant.sku, config),
    productId: product.id,
    slug: product.slug,
    name: product.name,
    sku: selectedVariant.sku,
    variantLabel: selectedVariant.label,
    finish: selectedVariant.finish,
    colorHex: selectedVariant.colorHex,
    imageUrl: selectedVariant.imageUrl ?? product.images[0],
    unitPricePaise: selectedVariant.pricePaise,
    quantity: 1,
    dimensionsLabel: formatDimensions(product.dimensions, unit),
    configuration: config,
    isSample: product.isSample,
  });

  const handleAdd = () => {
    addToCart(buildItem());
    setCartOpen(true);
  };

  const handleBuyNow = () => {
    // Preserves existing cart cleanly via separate buyNowItem state
    setBuyNowItem({ ...buildItem(), addedAt: Date.now() });
    navigate('/checkout?mode=buy-now');
  };

  const handleRestock = async () => {
    if (!user) {
      navigate(`/login?returnTo=${encodeURIComponent(`/product/${product.slug}`)}`);
      return;
    }
    setRestockSaving(true);
    try {
      await submitRestockRequest({
        id: createRefId('RST'),
        productId: product.id,
        productName: product.name,
        sku: selectedVariant.sku,
        variantLabel: selectedVariant.label,
        email: user.email || '',
      });
      toast('Restock alert saved to your account.', 'success');
    } catch {
      toast('Could not save restock alert right now.', 'error');
    } finally {
      setRestockSaving(false);
    }
  };

  return (
    <div className="pt-20 md:pt-24 pb-24 bg-white min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-[12px] text-[#5C5550] mb-6 flex items-center gap-2 flex-wrap">
          <Link to="/" className="hover:text-[#1A1A1A]">Home</Link>
          <span>/</span>
          <Link to={`/category/${product.categorySlug}`} className="hover:text-[#1A1A1A] capitalize">
            {product.categorySlug.replace('-', ' ')}
          </Link>
          <span>/</span>
          <span className="text-[#1A1A1A]">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Sticky Gallery */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-3">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#F7F5F2]">
              <img
                src={images[activeImage] ?? images[0]}
                alt={`${product.name} — view ${activeImage + 1}`}
                className="w-full h-full object-cover"
              />
              {product.has3D && (
                <Link
                  to="/showroom"
                  className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#150B04]/80 text-[#E8B48A] text-[12px] font-medium hover:bg-[#150B04] transition-colors"
                >
                  <Box className="w-3.5 h-3.5" /> View in 3D Showroom
                </Link>
              )}
            </div>

            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {images.map((src, i) => (
                <button
                  key={`${src}-${i}`}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`w-20 h-20 rounded-lg overflow-hidden shrink-0 border-2 transition-colors ${
                    activeImage === i ? 'border-[#1A1A1A]' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Right Purchase Module & Configurators */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-[12px] uppercase tracking-[0.1em] text-[#5C5550] mb-1">
                {product.primaryMaterial} · SKU {selectedVariant.sku}
              </p>
              <h1 className="font-display font-extrabold text-[28px] sm:text-[36px] leading-[1.08] tracking-[-0.02em] text-[#1A1A1A]">
                {product.name}
              </h1>
              <p className="text-[15px] text-[#5C5550] mt-2 leading-relaxed">{product.subtitle}</p>
            </div>

            <div className="flex items-baseline gap-3 pb-4 border-b border-[#E8E4DF]">
              <span className="text-[28px] font-bold text-[#1A1A1A] tabular-nums">
                {formatINR(selectedVariant.pricePaise)}
              </span>
              {selectedVariant.compareAtPaise && selectedVariant.compareAtPaise > selectedVariant.pricePaise && (
                <span className="text-[16px] text-[#8E8780] line-through tabular-nums">
                  {formatINR(selectedVariant.compareAtPaise)}
                </span>
              )}
              <span className="text-[12px] text-[#5C5550]">Incl. GST</span>
            </div>

            {/* Finish / Variant swatches */}
            <div className="space-y-2.5">
              <p className="text-[13px] font-medium text-[#1A1A1A]">
                Finish &amp; size: <span className="text-[#5C5550]">{selectedVariant.label}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, i) => (
                  <button
                    key={v.sku}
                    type="button"
                    onClick={() => {
                      setVariantIdx(i);
                      setActiveImage(0);
                    }}
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-[12px] font-medium transition-colors ${
                      variantIdx === i ? 'border-[#1A1A1A] bg-[#F7F5F2]' : 'border-[#E8E4DF] hover:border-[#1A1A1A]/50'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full border border-black/15 shrink-0" style={{ backgroundColor: v.colorHex }} />
                    <span>{v.finish}</span>
                  </button>
                ))}
              </div>
              <p className="text-[12px] text-[#5C5550] tabular-nums">
                {inStock
                  ? `In stock (${selectedVariant.stock} available) · Estimated dispatch ~${selectedVariant.leadTimeDays} days`
                  : 'Currently out of stock · Request notification below'}
              </p>
            </div>

            {/* Furniture-Specific Configurator */}
            {product.categorySlug === 'doors' && <DoorConfigurator onChange={setConfig} />}
            {product.categorySlug === 'beds' && <BedConfigurator onChange={setConfig} />}
            {product.categorySlug === 'wardrobes' && <WardrobeConfigurator onChange={setConfig} />}

            {/* Dimensions with cm / in toggle */}
            <div className="flex items-center justify-between py-3 border-t border-b border-[#E8E4DF] text-[13px]">
              <div>
                <p className="text-[#5C5550] text-[12px]">Dimensions (W × D × H)</p>
                <p className="font-semibold text-[#1A1A1A] tabular-nums">
                  {formatDimensions(product.dimensions, unit)}
                </p>
              </div>
              <div className="inline-flex rounded-full border border-[#E8E4DF] p-0.5 text-[12px]">
                <button
                  type="button"
                  onClick={() => setUnit('cm')}
                  className={`px-3 py-1 rounded-full font-medium ${unit === 'cm' ? 'bg-[#1A1A1A] text-white' : 'text-[#5C5550]'}`}
                >
                  cm
                </button>
                <button
                  type="button"
                  onClick={() => setUnit('in')}
                  className={`px-3 py-1 rounded-full font-medium ${unit === 'in' ? 'bg-[#1A1A1A] text-white' : 'text-[#5C5550]'}`}
                >
                  in
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              {inStock ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleAdd}
                    className="h-12 rounded-full bg-[#1A1A1A] text-white text-[14px] font-semibold hover:bg-neutral-800 transition-colors"
                  >
                    Add to cart
                  </button>
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="h-12 rounded-full bg-[#E8B48A] text-[#150B04] text-[14px] font-semibold hover:bg-[#f0c5a0] transition-colors"
                  >
                    Buy now
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={restockSaving}
                  onClick={handleRestock}
                  className="w-full h-12 rounded-full border border-[#1A1A1A] text-[#1A1A1A] text-[14px] font-semibold hover:bg-[#F7F5F2] transition-colors"
                >
                  {restockSaving ? 'Saving request...' : 'Notify me when back in stock'}
                </button>
              )}

              <div className="flex items-center gap-6 pt-1 text-[13px]">
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="inline-flex items-center gap-1.5 text-[#1A1A1A] hover:text-[#774424]"
                >
                  <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#C06B35] text-[#C06B35]' : ''}`} />
                  {isSaved ? 'Saved' : 'Save to wishlist'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleCompare(product.id)}
                  className="inline-flex items-center gap-1.5 text-[#1A1A1A] hover:text-[#774424]"
                >
                  {isCompared ? <Check className="w-4 h-4 text-[#774424]" /> : <Scale className="w-4 h-4" />}
                  {isCompared ? 'In compare' : 'Compare'}
                </button>
              </div>
            </div>

            {/* Will It Fit Tool */}
            <WillItFitTool dimensions={product.dimensions} productName={product.name} />

            {/* Specifications */}
            <div className="space-y-4 pt-2 text-[13px] text-[#5C5550] leading-relaxed">
              <div>
                <h3 className="font-semibold text-[#1A1A1A] mb-1">About this piece</h3>
                <p>{product.description}</p>
              </div>
              <div>
                <h3 className="font-semibold text-[#1A1A1A] mb-1">Care &amp; warranty</h3>
                <p>{product.careInstructions} {product.warranty}</p>
              </div>
              <div>
                <h3 className="font-semibold text-[#1A1A1A] mb-1">Returns &amp; assembly</h3>
                <p>
                  {product.returnPolicy}{' '}
                  {product.assemblyIncluded ? 'Optional carpenter assembly available at checkout.' : 'Ships ready for simple wall/floor placement.'}
                </p>
              </div>
            </div>

            {/* Verified reviews (never manufactured) */}
            <div className="pt-4 border-t border-[#E8E4DF]">
              <h3 className="font-semibold text-[15px] text-[#1A1A1A] mb-2">Verified customer reviews</h3>
              {reviews.length === 0 ? (
                <p className="text-[13px] text-[#5C5550]">
                  No published reviews yet. Verified reviews appear here once delivered orders are moderated by staff.
                </p>
              ) : (
                <div className="space-y-3">
                  {reviews.map((r) => (
                    <div key={r.reviewId} className="py-3 border-b border-[#E8E4DF]/60 text-[13px]">
                      <p className="font-medium text-[#1A1A1A]">{r.authorName} · {r.rating}/5</p>
                      <p className="text-[#5C5550] mt-1">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Pieces */}
        {related.length > 0 && (
          <section className="mt-20 pt-12 border-t border-[#E8E4DF]">
            <h2 className="font-display font-extrabold text-[24px] sm:text-[28px] text-[#1A1A1A] mb-6">
              Related pieces
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky mobile action bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#E8E4DF] px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] text-[#5C5550] truncate max-w-[140px]">{selectedVariant.finish}</p>
          <p className="text-[16px] font-bold text-[#1A1A1A] tabular-nums">{formatINR(selectedVariant.pricePaise)}</p>
        </div>
        {inStock ? (
          <button
            type="button"
            onClick={handleAdd}
            className="flex-1 max-w-[200px] h-11 rounded-full bg-[#1A1A1A] text-white text-[14px] font-semibold"
          >
            Add to cart
          </button>
        ) : (
          <button
            type="button"
            onClick={handleRestock}
            className="flex-1 max-w-[200px] h-11 rounded-full border border-[#1A1A1A] text-[13px] font-semibold"
          >
            Notify me
          </button>
        )}
      </div>
    </div>
  );
};
