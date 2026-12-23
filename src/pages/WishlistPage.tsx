import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export const WishlistPage: React.FC = () => {
  const { wishlist, products, user } = useStore();
  const items = wishlist
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="pt-20 md:pt-24 pb-20 bg-white min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="pb-6 border-b border-[#E8E4DF] flex items-end justify-between gap-4">
          <div>
            <h1 className="font-display font-extrabold text-[30px] sm:text-[40px] text-[#1A1A1A]">
              Saved pieces
            </h1>
            <p className="text-[14px] text-[#5C5550] mt-1">
              {user
                ? 'Synced with your Google account across devices.'
                : 'Saved on this device. Sign in with Google to sync your wishlist across devices.'}
            </p>
          </div>
          {!user && (
            <Link to="/login?returnTo=/wishlist" className="text-[13px] font-semibold underline underline-offset-4">
              Sign in to sync
            </Link>
          )}
        </div>

        {items.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <p className="text-[16px] font-medium text-[#1A1A1A]">Your wishlist is empty</p>
            <Link to="/shop" className="inline-block px-6 py-2.5 rounded-full bg-[#1A1A1A] text-white text-[14px] font-medium">
              Explore catalogue
            </Link>
          </div>
        ) : (
          <div className="pt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
