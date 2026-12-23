import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Scale } from 'lucide-react';
import { Product } from '../types/store';
import { useStore } from '../context/StoreContext';
import { buildCartItemKey, formatDimensions, formatINR } from '../utils/format';

interface ProductCardProps {
  product: Product;
  showQuickActions?: boolean;
  className?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  showQuickActions = true,
  className = '',
}) => {
  const { wishlist, toggleWishlist, compareIds, toggleCompare, addToCart } = useStore();
  const [imgFailed, setImgFailed] = useState(false);

  const isSaved = wishlist.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const hasMultipleOptions = product.variants.length > 1 || product.categorySlug === 'doors' || product.categorySlug === 'beds' || product.categorySlug === 'wardrobes';
  const defaultVariant = product.variants[0];
  const inStock = defaultVariant ? defaultVariant.stock > 0 : product.stock > 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!defaultVariant || !inStock) return;
    addToCart({
      itemKey: buildCartItemKey(product.id, defaultVariant.sku),
      productId: product.id,
      slug: product.slug,
      name: product.name,
      sku: defaultVariant.sku,
      variantLabel: defaultVariant.label,
      finish: defaultVariant.finish,
      colorHex: defaultVariant.colorHex,
      imageUrl: defaultVariant.imageUrl ?? product.images[0],
      unitPricePaise: defaultVariant.pricePaise,
      quantity: 1,
      dimensionsLabel: formatDimensions(product.dimensions, 'cm'),
      isSample: product.isSample,
    });
  };

  return (
    <article className={`group flex flex-col h-full ${className}`}>
      <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-[#F7F5F2] mb-3.5">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          {imgFailed ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-[#EFEAE4] to-[#E3DBD2] text-[#5C5550]">
              <span className="font-display font-extrabold text-sm tracking-widest text-[#311508]">WELLAND</span>
              <span className="text-[12px] mt-1">{product.name}</span>
            </div>
          ) : (
            <img
              src={product.images[0]}
              alt={`${product.name} in ${product.primaryFinish}`}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover transition-transform duration-500 ease-arch group-hover:scale-[1.03]"
            />
          )}
        </Link>

        {showQuickActions && (
          <div className="absolute top-3 right-3 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
              className="w-9 h-9 rounded-full bg-white/92 text-[#1A1A1A] flex items-center justify-center shadow-sm hover:bg-white transition-colors"
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#C06B35] text-[#C06B35]' : ''}`} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => toggleCompare(product.id)}
              aria-label={isCompared ? `Remove ${product.name} from compare` : `Compare ${product.name}`}
              title="Compare"
              className={`w-9 h-9 rounded-full flex items-center justify-center shadow-sm transition-colors ${
                isCompared ? 'bg-[#150B04] text-[#E8B48A]' : 'bg-white/92 text-[#1A1A1A] hover:bg-white'
              }`}
            >
              <Scale className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1">
        <p className="text-[11px] uppercase tracking-[0.08em] text-[#5C5550] mb-1 truncate">
          {product.primaryFinish}
          {product.has3D ? ' · 3D view' : ''}
        </p>

        <Link
          to={`/product/${product.slug}`}
          className="text-[15px] font-semibold text-[#1A1A1A] leading-snug hover:text-[#774424] transition-colors line-clamp-2"
        >
          {product.name}
        </Link>

        <p className="text-[12px] text-[#5C5550] mt-1 tabular-nums">
          {product.dimensions.widthCm} × {product.dimensions.depthCm} × {product.dimensions.heightCm} cm
        </p>

        <div className="mt-auto pt-3 flex items-baseline justify-between gap-2 border-t border-[#E8E4DF]/70">
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-semibold text-[#1A1A1A] tabular-nums">
              {formatINR(product.pricePaise)}
            </span>
            {product.compareAtPaise && product.compareAtPaise > product.pricePaise && (
              <span className="text-[12px] text-[#8E8780] line-through tabular-nums">
                {formatINR(product.compareAtPaise)}
              </span>
            )}
          </div>

          {hasMultipleOptions ? (
            <Link
              to={`/product/${product.slug}`}
              className="text-[12px] font-semibold text-[#1A1A1A] underline underline-offset-4 decoration-neutral-400 hover:decoration-neutral-900 whitespace-nowrap transition-colors"
            >
              Choose options
            </Link>
          ) : inStock ? (
            <button
              type="button"
              onClick={handleQuickAdd}
              className="text-[12px] font-semibold text-[#1A1A1A] underline underline-offset-4 decoration-neutral-400 hover:decoration-neutral-900 whitespace-nowrap transition-colors"
            >
              Add to cart
            </button>
          ) : (
            <Link
              to={`/product/${product.slug}`}
              className="text-[12px] text-[#5C5550] whitespace-nowrap"
            >
              Restock alert
            </Link>
          )}
        </div>
      </div>
    </article>
  );
};
