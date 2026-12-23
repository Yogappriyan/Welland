import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export const CategoriesPage: React.FC = () => {
  const { categories, products } = useStore();

  return (
    <div className="pt-20 md:pt-24 pb-20 bg-white min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="pb-8 border-b border-[#E8E4DF]">
          <h1 className="font-display font-extrabold text-[32px] sm:text-[46px] tracking-[-0.02em] text-[#1A1A1A]">
            All categories
          </h1>
          <p className="text-[15px] text-[#5C5550] mt-2 max-w-2xl">
            Eighteen departments covering entrance doors, beds, almirahs, living, dining and custom millwork across Indian homes.
          </p>
        </div>

        <div className="pt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {categories.map((cat) => {
            const count = products.filter((p) => p.categorySlug === cat.slug).length;
            return (
              <article key={cat.id} className="group">
                <Link to={cat.isCustomOnly ? '/custom' : `/category/${cat.slug}`} className="block">
                  <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[#F7F5F2] mb-4">
                    <img
                      src={cat.imageUrl}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 ease-arch group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-display font-extrabold text-[20px] text-[#1A1A1A] group-hover:text-[#774424] transition-colors">
                      {cat.code}. {cat.name}
                    </h2>
                    <span className="text-[12px] text-[#5C5550] tabular-nums whitespace-nowrap">
                      {cat.isCustomOnly ? 'By quote' : `${count} items`}
                    </span>
                  </div>
                </Link>
                <p className="text-[13px] text-[#5C5550] mt-1.5 leading-relaxed">{cat.description}</p>
                <p className="text-[12px] text-[#8E8780] mt-2 leading-relaxed">
                  {cat.subcategories.join(' · ')}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
