import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { SEARCH_SYNONYMS } from '../data/catalogue';

export const ShopPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, categories } = useStore();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const q = searchParams.get('q') ?? '';
  const sort = searchParams.get('sort') ?? 'featured';
  const maxPrice = Number(searchParams.get('maxPrice') ?? 0);
  const maxWidth = Number(searchParams.get('maxWidth') ?? 0);
  const materialFilter = searchParams.get('material') ?? '';
  const storageFilter = searchParams.get('storage') ?? '';
  const inStockOnly = searchParams.get('inStock') === '1';

  const activeCategory = slug ? categories.find((c) => c.slug === slug) : undefined;

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value) next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  const clearAll = () => setSearchParams({}, { replace: true });

  const materials = useMemo(() => {
    const pool = slug ? products.filter((p) => p.categorySlug === slug) : products;
    return Array.from(new Set(pool.map((p) => p.primaryMaterial.split('&')[0].trim()))).slice(0, 8);
  }, [products, slug]);

  const filtered = useMemo(() => {
    const clean = q.trim().toLowerCase();
    const expanded = new Set<string>();
    if (clean) {
      expanded.add(clean);
      for (const [k, vals] of Object.entries(SEARCH_SYNONYMS)) {
        if (clean.includes(k) || k.includes(clean)) vals.forEach((v) => expanded.add(v));
      }
    }

    let list = products.filter((p) => {
      if (slug && p.categorySlug !== slug) return false;
      if (maxPrice > 0 && p.pricePaise > maxPrice * 100) return false;
      if (maxWidth > 0 && p.dimensions.widthCm > maxWidth) return false;
      if (materialFilter && !p.primaryMaterial.toLowerCase().includes(materialFilter.toLowerCase())) return false;
      if (storageFilter && p.storageType !== storageFilter) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (expanded.size > 0) {
        const hay = [
          p.name, p.sku, p.subtitle, p.categorySlug, p.subcategory,
          p.primaryMaterial, p.primaryFinish, ...(p.searchTerms ?? []),
        ].join(' ').toLowerCase();
        if (!Array.from(expanded).some((t) => hay.includes(t))) return false;
      }
      return true;
    });

    if (sort === 'price-asc') list = [...list].sort((a, b) => a.pricePaise - b.pricePaise);
    else if (sort === 'price-desc') list = [...list].sort((a, b) => b.pricePaise - a.pricePaise);
    else if (sort === 'newest') list = [...list].sort((a, b) => Number(Boolean(b.isNewArrival)) - Number(Boolean(a.isNewArrival)));
    else list = [...list].sort((a, b) => (a.featuredRank ?? 99) - (b.featuredRank ?? 99));

    return list;
  }, [products, slug, q, maxPrice, maxWidth, materialFilter, storageFilter, inStockOnly, sort]);

  const activeChips = [
    q ? { key: 'q', label: `Search: ${q}` } : null,
    maxPrice > 0 ? { key: 'maxPrice', label: `Under ₹${maxPrice.toLocaleString('en-IN')}` } : null,
    maxWidth > 0 ? { key: 'maxWidth', label: `Width ≤ ${maxWidth} cm` } : null,
    materialFilter ? { key: 'material', label: materialFilter } : null,
    storageFilter ? { key: 'storage', label: `Storage: ${storageFilter}` } : null,
    inStockOnly ? { key: 'inStock', label: 'In stock only' } : null,
  ].filter((c): c is { key: string; label: string } => Boolean(c));

  const filterPanel = (
    <div className="space-y-6 text-[13px]">
      <div>
        <p className="font-semibold text-[#1A1A1A] mb-2.5">Search within results</p>
        <input
          type="search"
          value={q}
          onChange={(e) => setParam('q', e.target.value)}
          placeholder="e.g. almirah, teak, SKU"
          className="w-full px-3 py-2 rounded-lg border border-[#E8E4DF] focus:border-[#1A1A1A] outline-none"
        />
      </div>

      <div>
        <p className="font-semibold text-[#1A1A1A] mb-2.5">Maximum price (INR)</p>
        <div className="flex flex-wrap gap-1.5">
          {[0, 20000, 35000, 50000, 75000].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setParam('maxPrice', v ? String(v) : '')}
              className={`px-3 py-1.5 rounded-md border transition-colors tabular-nums ${
                maxPrice === v ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]' : 'border-[#E8E4DF] text-[#1A1A1A] hover:border-[#1A1A1A]'
              }`}
            >
              {v === 0 ? 'Any' : `≤ ₹${(v / 1000).toFixed(0)}k`}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="font-semibold text-[#1A1A1A] mb-2.5">Max width (cm)</p>
        <div className="flex flex-wrap gap-1.5">
          {[0, 100, 150, 190, 240].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setParam('maxWidth', v ? String(v) : '')}
              className={`px-3 py-1.5 rounded-md border transition-colors tabular-nums ${
                maxWidth === v ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]' : 'border-[#E8E4DF] text-[#1A1A1A] hover:border-[#1A1A1A]'
              }`}
            >
              {v === 0 ? 'Any' : `≤ ${v} cm`}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="font-semibold text-[#1A1A1A] mb-2.5">Material</p>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => setParam('material', '')}
            className={`block text-left w-full py-1 ${!materialFilter ? 'font-semibold text-[#1A1A1A]' : 'text-[#5C5550] hover:text-[#1A1A1A]'}`}
          >
            All materials
          </button>
          {materials.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setParam('material', materialFilter === m ? '' : m)}
              className={`block text-left w-full py-1 ${materialFilter === m ? 'font-semibold text-[#774424]' : 'text-[#5C5550] hover:text-[#1A1A1A]'}`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="font-semibold text-[#1A1A1A] mb-2.5">Storage type</p>
        <select
          value={storageFilter}
          onChange={(e) => setParam('storage', e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-[#E8E4DF] bg-white"
        >
          <option value="">Any</option>
          <option value="hydraulic">Hydraulic lift</option>
          <option value="sliding">Sliding panels</option>
          <option value="hinged">Hinged doors</option>
          <option value="drawer">Drawers</option>
          <option value="shelved">Open shelves</option>
        </select>
      </div>

      <label className="flex items-center gap-2 text-[#1A1A1A]">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setParam('inStock', e.target.checked ? '1' : '')}
        />
        In stock only
      </label>

      {activeChips.length > 0 && (
        <button
          type="button"
          onClick={clearAll}
          className="text-[13px] font-semibold underline underline-offset-4 text-[#774424]"
        >
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="pt-20 md:pt-24 pb-20 bg-white min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-[12px] text-[#5C5550] mb-4 flex items-center gap-2">
          <Link to="/" className="hover:text-[#1A1A1A]">Home</Link>
          <span>/</span>
          <Link to="/categories" className="hover:text-[#1A1A1A]">Catalogue</Link>
          {activeCategory && (
            <>
              <span>/</span>
              <span className="text-[#1A1A1A]">{activeCategory.name}</span>
            </>
          )}
        </nav>

        <div className="pb-6 border-b border-[#E8E4DF] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display font-extrabold text-[30px] sm:text-[42px] tracking-[-0.02em] text-[#1A1A1A]">
              {activeCategory ? activeCategory.name : q ? `Results for “${q}”` : 'All furniture & doors'}
            </h1>
            {activeCategory && (
              <p className="text-[14px] text-[#5C5550] mt-1.5 max-w-2xl">{activeCategory.description}</p>
            )}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-[13px] text-[#5C5550] tabular-nums">{filtered.length} pieces</span>
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#1A1A1A] text-[13px] font-medium"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filter
            </button>
            <select
              value={sort}
              onChange={(e) => setParam('sort', e.target.value)}
              aria-label="Sort products"
              className="px-3.5 py-2 rounded-full border border-[#E8E4DF] bg-white text-[13px] font-medium"
            >
              <option value="featured">Featured</option>
              <option value="newest">New arrivals</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </div>
        </div>

        {/* Removable active filter chips */}
        {activeChips.length > 0 && (
          <div className="py-4 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => setParam(chip.key, '')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F5F2] text-[12px] font-medium text-[#1A1A1A] hover:bg-[#E8E4DF]"
              >
                {chip.label} <X className="w-3 h-3" />
              </button>
            ))}
            <button type="button" onClick={clearAll} className="text-[12px] font-medium underline underline-offset-4 text-[#5C5550] ml-2">
              Clear all
            </button>
          </div>
        )}

        <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 pr-6 border-r border-[#E8E4DF]">
            {filterPanel}
          </aside>

          {/* Product Grid (4 desktop / 3 tablet / 2 phone) */}
          <div className="lg:col-span-9">
            {filtered.length === 0 ? (
              <div className="py-20 text-center space-y-4">
                <h2 className="text-[20px] font-semibold text-[#1A1A1A]">No pieces match these filters</h2>
                <p className="text-[14px] text-[#5C5550] max-w-md mx-auto">
                  Try clearing a size or material filter, or request a made-to-measure piece crafted to your exact dimensions.
                </p>
                <div className="flex items-center justify-center gap-4 pt-2">
                  <button type="button" onClick={clearAll} className="px-6 py-2.5 rounded-full bg-[#1A1A1A] text-white text-[14px] font-medium">
                    Clear filters
                  </button>
                  <Link to="/custom" className="text-[14px] font-semibold underline underline-offset-4">
                    Request custom quote
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
                {filtered.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile bottom sheet filter drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileFilterOpen(false)} />
          <div className="absolute bottom-0 inset-x-0 max-h-[82svh] overflow-y-auto bg-white rounded-t-2xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-[#E8E4DF] pb-4">
              <h2 className="text-[16px] font-semibold">Filters</h2>
              <button type="button" onClick={() => setMobileFilterOpen(false)} aria-label="Close filters">
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterPanel}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="w-full py-3 rounded-full bg-[#1A1A1A] text-white text-[14px] font-medium"
            >
              Show {filtered.length} pieces
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
