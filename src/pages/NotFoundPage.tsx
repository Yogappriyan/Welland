import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage: React.FC = () => (
  <div className="pt-32 pb-24 px-6 text-center min-h-[70vh] flex flex-col items-center justify-center bg-white">
    <p className="text-[12px] uppercase tracking-[0.14em] text-[#774424] mb-2">404</p>
    <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#1A1A1A]">
      This page isn’t in the showroom
    </h1>
    <p className="text-[15px] text-[#5C5550] mt-2 max-w-md">
      The piece or route you requested may have moved. Browse all eighteen categories or return home.
    </p>
    <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
      <Link to="/" className="px-6 py-3 rounded-full bg-[#1A1A1A] text-white text-[14px] font-medium">
        Return home
      </Link>
      <Link to="/categories" className="px-6 py-3 rounded-full border border-[#1A1A1A] text-[#1A1A1A] text-[14px] font-medium">
        View categories
      </Link>
    </div>
  </div>
);
