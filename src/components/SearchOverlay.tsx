import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, Clock } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SEARCH_SYNONYMS } from '../data/catalogue';
import { formatINR } from '../utils/format';

export const SearchOverlay: React.FC = () => {
  const navigate = useNavigate();
  const { searchOpen, setSearchOpen, products, categories, recentSearches, addRecentSearch } = useStore();
  const [term, setTerm] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!searchOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [searchOpen, setSearchOpen]);

  const expandedTerms = useMemo(() => {
    const clean = term.trim().toLowerCase();
    if (!clean) return [];
    const tokens = new Set<string>([clean]);
    for (const [key, list] of Object.entries(SEARCH_SYNONYMS)) {
      if (clean.includes(key) || key.includes(clean)) {
        list.forEach((syn) => tokens.add(syn));
      }
    }
    return Array.from(tokens);
  }, [term]);

  const matches = useMemo(() => {
    if (expandedTerms.length === 0) return [];
    return products
      .filter((p) => {
        const hay = [
          p.name,
          p.sku,
          p.subtitle,
          p.categorySlug,
          p.subcategory,
          p.primaryMaterial,
          p.primaryFinish,
          ...(p.searchTerms ?? []),
        ]
          .join(' ')
          .toLowerCase();
        return expandedTerms.some((t) => hay.includes(t));
      })
      .slice(0, 6);
  }, [products, expandedTerms]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = term.trim();
    if (!clean) return;
    addRecentSearch(clean);
    setSearchOpen(false);
    navigate(`/search?q=${encodeURIComponent(clean)}`);
  };

  if (!searchOpen) return null;

  return (
    <div className="fixed inset-0 z-[80]">
      <div
        onClick={() => setSearchOpen(false)}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search Welland catalogue"
        className="relative bg-white w-full border-b border-[#E8E4DF] shadow-2xl animate-fade-in"
      >
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-10 py-6">
          <form onSubmit={handleSubmit} className="flex items-center gap-3 border-b border-[#1A1A1A] pb-3">
            <Search className="w-5 h-5 text-[#5C5550] shrink-0" />
            <input
              ref={inputRef}
              type="search"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search doors, almirah, walnut bed, SKU..."
              className="flex-1 text-[17px] sm:text-[19px] text-[#1A1A1A] placeholder:text-[#8E8780] bg-transparent outline-none"
            />
            {term && (
              <button type="button" onClick={() => setTerm('')} aria-label="Clear search" className="p-1.5 text-[#5C5550] hover:text-[#1A1A1A]">
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="text-[13px] font-medium text-[#5C5550] hover:text-[#1A1A1A] pl-2 whitespace-nowrap"
            >
              Close
            </button>
          </form>

          <div className="pt-6 pb-2 grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-4 space-y-5">
              {recentSearches.length > 0 && (
                <div>
                  <p className="text-[12px] font-medium text-[#5C5550] mb-2.5 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Recent searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setTerm(s);
                          setSearchOpen(false);
                          navigate(`/search?q=${encodeURIComponent(s)}`);
                        }}
                        className="text-[13px] px-3 py-1.5 rounded-md bg-[#F7F5F2] text-[#1A1A1A] hover:bg-[#E8E4DF] transition-colors"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-[12px] font-medium text-[#5C5550] mb-2.5">Popular searches</p>
                <div className="flex flex-wrap gap-2">
                  {['Teak door', 'Almirah', 'Hydraulic bed', 'Linen sofa', 'Mandir', 'Dining set'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setTerm(s);
                        addRecentSearch(s);
                      }}
                      className="text-[13px] px-3 py-1.5 rounded-md bg-[#F7F5F2] text-[#1A1A1A] hover:bg-[#E8E4DF] transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="md:col-span-8">
              {term.trim() ? (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-[12px] font-medium text-[#5C5550]">
                      Suggestions for “{term.trim()}”
                      {expandedTerms.length > 1 && ` · also matching ${expandedTerms.slice(1, 3).join(', ')}`}
                    </p>
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="text-[13px] font-medium text-[#774424] inline-flex items-center gap-1 hover:underline underline-offset-4"
                    >
                      View all results <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {matches.length === 0 ? (
                    <p className="text-[14px] text-[#5C5550] py-6">No direct matches yet. Try searching “wardrobe”, “teak”, or “bed”.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {matches.map((p) => (
                        <Link
                          key={p.id}
                          to={`/product/${p.slug}`}
                          onClick={() => {
                            addRecentSearch(term.trim());
                            setSearchOpen(false);
                          }}
                          className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#F7F5F2] transition-colors"
                        >
                          <img src={p.images[0]} alt={p.name} className="w-14 h-16 rounded-md object-cover bg-[#F7F5F2] shrink-0" />
                          <div className="min-w-0">
                            <p className="text-[14px] font-medium text-[#1A1A1A] truncate">{p.name}</p>
                            <p className="text-[12px] text-[#5C5550] truncate">{p.primaryFinish} · {p.sku}</p>
                            <p className="text-[13px] font-semibold text-[#1A1A1A] tabular-nums mt-0.5">{formatINR(p.pricePaise)}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <p className="text-[12px] font-medium text-[#5C5550] mb-3">Browse departments</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {categories.slice(0, 6).map((cat) => (
                      <Link
                        key={cat.id}
                        to={cat.isCustomOnly ? '/custom' : `/category/${cat.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#F7F5F2] transition-colors"
                      >
                        <img src={cat.imageUrl} alt={cat.name} className="w-12 h-12 rounded-md object-cover bg-[#F7F5F2] shrink-0" />
                        <span className="text-[14px] font-medium text-[#1A1A1A]">{cat.shortLabel}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
