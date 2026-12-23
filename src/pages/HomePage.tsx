import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import { HeroSlider } from '../components/HeroSlider';
import { ProductCard } from '../components/ProductCard';
import { RoomMarquee } from '../components/RoomMarquee';
import { useStore } from '../context/StoreContext';
import { Product } from '../types/store';
import { WELLAND_IMAGES } from '../data/assets';

const FAQ_ITEMS = [
  {
    q: 'How do delivery and installation work in India?',
    a: 'We deliver across configured metro PIN codes in Bengaluru, Mumbai, Pune, Hyderabad, Chennai, Delhi NCR, Ahmedabad, Jaipur, Kochi and Kolkata. Optional carpenter assembly and door-frame fitting can be added at checkout.',
  },
  {
    q: 'Does placing an order request charge my card right away?',
    a: 'No. In this preview, checkout creates a real Firestore order request marked Pending store review with Payment on delivery. Staff verify stock and serviceability before confirming your final total.',
  },
  {
    q: 'Can I order nonstandard door heights or fitted wardrobes?',
    a: 'Yes. Use the Made to Measure form or the Doors and Wardrobes configurators to submit exact millimetres, timber preference, and hinge orientation. We issue a tracked reference number for your quote.',
  },
  {
    q: 'What is included with solid teak and walnut care?',
    a: 'Every piece ships with a timber care guide suited for Indian monsoon humidity. Wipe with a soft dry cloth and re-oil matte surfaces annually to maintain natural grain warmth.',
  },
];

const ProductRail: React.FC<{
  title: string;
  subtitle?: string;
  items: Product[];
  viewAllHref: string;
}> = ({ title, subtitle, items, viewAllHref }) => {
  const railRef = useRef<HTMLDivElement | null>(null);
  const scrollBy = (dir: number) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  if (items.length === 0) return null;

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 border-t border-[#E8E4DF]">
      <div className="flex items-end justify-between gap-4 mb-7">
        <div>
          <h2 className="font-display font-extrabold text-[24px] sm:text-[32px] tracking-[-0.02em] text-[#1A1A1A]">
            {title}
          </h2>
          {subtitle && <p className="text-[14px] text-[#5C5550] mt-1">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to={viewAllHref}
            className="text-[13px] font-semibold text-[#1A1A1A] underline underline-offset-4 decoration-neutral-400 hover:decoration-neutral-900 transition-colors whitespace-nowrap"
          >
            View all
          </Link>
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              aria-label={`Scroll ${title} left`}
              className="w-9 h-9 rounded-full border border-[#E8E4DF] flex items-center justify-center hover:border-[#1A1A1A] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              aria-label={`Scroll ${title} right`}
              className="w-9 h-9 rounded-full border border-[#E8E4DF] flex items-center justify-center hover:border-[#1A1A1A] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={railRef}
        className="flex gap-4 sm:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0 pb-2"
      >
        {items.map((p) => (
          <div key={p.id} className="w-[72vw] sm:w-[270px] lg:w-[290px] flex-shrink-0 snap-start">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
};

export const HomePage: React.FC = () => {
  const { categories, products, recentlyViewed, settings, catalogueSource } = useStore();
  const [showAllMobileCats, setShowAllMobileCats] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 10);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 10);
  const recentProducts = recentlyViewed
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const visibleMobileCategories = showAllMobileCats ? categories : categories.slice(0, 6);

  return (
    <div className="bg-white">
      {/* A. Full-width sliding showroom hero */}
      <HeroSlider />

      {/* Quiet sample catalogue disclosure when running bundled preview */}
      {catalogueSource === 'preview' && (
        <div className="bg-[#F7F5F2] border-b border-[#E8E4DF] py-2 px-4 text-center text-[12px] text-[#5C5550]">
          Showing Welland bundled sample catalogue · Prices are illustrative INR · Real orders &amp; quotes persist to Cloud Firestore
        </div>
      )}

      {/* B. Shop by Category */}
      <section aria-labelledby="categories-heading" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <h2 id="categories-heading" className="font-display font-extrabold text-[24px] sm:text-[32px] tracking-[-0.02em] text-[#1A1A1A]">
              Shop by category
            </h2>
            <p className="text-[14px] text-[#5C5550] mt-1">
              Architectural doors, beds, wardrobes and made-to-measure spaces.
            </p>
          </div>
          <Link
            to="/categories"
            className="text-[13px] font-semibold text-[#1A1A1A] underline underline-offset-4 decoration-neutral-400 hover:decoration-neutral-900 transition-colors whitespace-nowrap"
          >
            All 18 categories
          </Link>
        </div>

        {/* Desktop 6-column grid / Mobile 3-column grid */}
        <div className="hidden sm:grid sm:grid-cols-3 lg:grid-cols-6 gap-x-4 gap-y-7">
          {categories.slice(0, 12).map((cat) => (
            <Link
              key={cat.id}
              to={cat.isCustomOnly ? '/custom' : `/category/${cat.slug}`}
              className="group block text-center"
            >
              <div className="aspect-square rounded-xl overflow-hidden bg-[#F7F5F2] mb-2.5">
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 ease-arch group-hover:scale-105"
                />
              </div>
              <p className="text-[13px] font-medium text-[#1A1A1A] group-hover:text-[#774424] transition-colors">
                {cat.shortLabel}
              </p>
            </Link>
          ))}
        </div>

        {/* Mobile 3-col grid with expandable View all categories */}
        <div className="sm:hidden">
          <div className="grid grid-cols-3 gap-x-3 gap-y-5">
            {visibleMobileCategories.map((cat) => (
              <Link
                key={cat.id}
                to={cat.isCustomOnly ? '/custom' : `/category/${cat.slug}`}
                className="group block text-center"
              >
                <div className="aspect-square rounded-lg overflow-hidden bg-[#F7F5F2] mb-2">
                  <img src={cat.imageUrl} alt={cat.name} loading="lazy" className="w-full h-full object-cover" />
                </div>
                <p className="text-[12px] font-medium text-[#1A1A1A] leading-tight">{cat.shortLabel}</p>
              </Link>
            ))}
          </div>
          {categories.length > 6 && (
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setShowAllMobileCats((v) => !v)}
                className="text-[13px] font-semibold text-[#1A1A1A] underline underline-offset-4 decoration-neutral-400"
              >
                {showAllMobileCats ? 'Show fewer categories' : 'View all categories'}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* C. Best Sellers product slider */}
      <ProductRail
        title="Featured pieces"
        subtitle="Signature doors, seating and storage built from kiln-seasoned timber."
        items={bestSellers}
        viewAllHref="/shop?sort=featured"
      />

      {/* D. Shop the Room curved image gallery */}
      <RoomMarquee />

      {/* E. New Arrivals */}
      <ProductRail
        title="New arrivals"
        subtitle="Recent additions across living, dining, entryways and home study."
        items={newArrivals.length > 0 ? newArrivals : products.slice(5, 13)}
        viewAllHref="/shop?sort=newest"
      />

      {/* Separate Made to Measure Feature */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 border-t border-[#E8E4DF]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 aspect-[4/3] rounded-2xl overflow-hidden bg-[#F7F5F2]">
            <img
              src={WELLAND_IMAGES.timberJoinery}
              alt="Handcrafted Indian teak mortise-and-tenon joinery and brass hardware"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 lg:pl-6 max-w-xl">
            <h2 className="font-display font-extrabold text-[30px] sm:text-[42px] tracking-[-0.02em] leading-[1.06] text-[#1A1A1A] text-balance">
              Made to fit your space.
            </h2>
            <p className="text-[16px] text-[#5C5550] leading-relaxed mt-4">
              Submit opening dimensions for double-height main doors, wall-to-wall sliding wardrobes, or modular kitchens. Our workshop prepares a measured quotation before production begins.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-8">
              <Link
                to="/custom"
                className="text-[15px] font-semibold text-neutral-900 underline underline-offset-4 decoration-neutral-400 hover:decoration-neutral-900 transition-colors"
              >
                Request a quote
              </Link>
              <Link
                to="/measurements"
                className="text-[15px] font-semibold text-neutral-900 underline underline-offset-4 decoration-neutral-400 hover:decoration-neutral-900 transition-colors"
              >
                Book a measurement
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* F. Recently Viewed (when available) */}
      {recentProducts.length > 0 && (
        <ProductRail
          title="Recently viewed"
          items={recentProducts}
          viewAllHref="/shop"
        />
      )}

      {/* Delivery & Installation help */}
      <section className="bg-[#F7F5F2] border-t border-[#E8E4DF]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-[16px] font-semibold text-[#1A1A1A]">Delivery across Indian metros</h3>
            <p className="text-[14px] text-[#5C5550] leading-relaxed mt-2">{settings.deliveryPolicy}</p>
          </div>
          <div>
            <h3 className="text-[16px] font-semibold text-[#1A1A1A]">Assembly &amp; fitting</h3>
            <p className="text-[14px] text-[#5C5550] leading-relaxed mt-2">{settings.assemblyPolicy}</p>
          </div>
          <div>
            <h3 className="text-[16px] font-semibold text-[#1A1A1A]">Timber care &amp; returns</h3>
            <p className="text-[14px] text-[#5C5550] leading-relaxed mt-2">{settings.returnPolicy}</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-[900px] mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <h2 className="font-display font-extrabold text-[24px] sm:text-[32px] tracking-[-0.02em] text-[#1A1A1A] text-center mb-8">
          Frequently asked
        </h2>
        <div className="divide-y divide-[#E8E4DF] border-t border-b border-[#E8E4DF]">
          {FAQ_ITEMS.map((item, i) => {
            const isOpen = openFaq === i;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left"
                >
                  <span className="text-[15px] sm:text-[16px] font-medium text-[#1A1A1A]">{item.q}</span>
                  <ChevronDown className={`w-4 h-4 text-[#5C5550] shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <p className="pb-5 text-[14px] text-[#5C5550] leading-relaxed max-w-2xl">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
