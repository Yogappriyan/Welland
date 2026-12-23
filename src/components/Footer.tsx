import React from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from './BrandMark';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { settings } = useStore();
  return (
    <footer className="bg-[#150B04] text-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-4 space-y-4">
            <Link to="/">
              <BrandMark tone="light" />
            </Link>
            <p className="text-[14px] text-white/70 leading-relaxed max-w-xs font-showroom">
              Architectural doors, solid-wood storage, and tailored seating proportioned for Indian apartments and residences.
            </p>
            <p className="text-[12px] text-[#E8B48A]/85 leading-relaxed max-w-xs">
              {settings.showroomHours}
            </p>
            {/* Only show configured contact channels — never invent phone/address */}
            {(settings.supportEmail || settings.supportPhone || settings.showroomAddress) && (
              <div className="text-[13px] text-white/75 space-y-1 pt-2">
                {settings.supportEmail && <p>{settings.supportEmail}</p>}
                {settings.supportPhone && <p>{settings.supportPhone}</p>}
                {settings.showroomAddress && <p>{settings.showroomAddress}</p>}
              </div>
            )}
          </div>

          <div className="md:col-span-2 space-y-3">
            <p className="text-[12px] font-medium text-[#E8B48A]">Catalogue</p>
            <ul className="space-y-2 text-[14px] text-white/75">
              <li><Link to="/category/doors" className="hover:text-white transition-colors">Doors</Link></li>
              <li><Link to="/category/beds" className="hover:text-white transition-colors">Beds</Link></li>
              <li><Link to="/category/wardrobes" className="hover:text-white transition-colors">Wardrobes</Link></li>
              <li><Link to="/category/sofas" className="hover:text-white transition-colors">Sofas &amp; Recliners</Link></li>
              <li><Link to="/category/dining" className="hover:text-white transition-colors">Dining</Link></li>
              <li><Link to="/categories" className="hover:text-white transition-colors">All Categories</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <p className="text-[12px] font-medium text-[#E8B48A]">Experience</p>
            <ul className="space-y-2 text-[14px] text-white/75">
              <li><Link to="/showroom" className="hover:text-white transition-colors">3D Showroom</Link></li>
              <li><Link to="/room/living" className="hover:text-white transition-colors">Shop the Room</Link></li>
              <li><Link to="/custom" className="hover:text-white transition-colors">Made to Measure</Link></li>
              <li><Link to="/measurements" className="hover:text-white transition-colors">Book a Measurement</Link></li>
              <li><Link to="/compare" className="hover:text-white transition-colors">Compare Pieces</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <p className="text-[12px] font-medium text-[#E8B48A]">Customer</p>
            <ul className="space-y-2 text-[14px] text-white/75">
              <li><Link to="/account" className="hover:text-white transition-colors">My Account</Link></li>
              <li><Link to="/wishlist" className="hover:text-white transition-colors">Wishlist</Link></li>
              <li><Link to="/cart" className="hover:text-white transition-colors">Cart</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Sign in</Link></li>
              <li><Link to="/admin" className="hover:text-white transition-colors">Store Admin</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <p className="text-[12px] font-medium text-[#E8B48A]">Service Areas</p>
            <p className="text-[13px] text-white/70 leading-relaxed">
              {settings.serviceableCities.slice(0, 6).join(', ')} and select nearby PIN codes.
            </p>
            <Link
              to="/custom"
              className="inline-block text-[13px] font-medium text-[#E8B48A] underline underline-offset-4 decoration-[#E8B48A]/50 hover:decoration-[#E8B48A] transition-colors"
            >
              Enquire for other cities
            </Link>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12px] text-white/55">
          <p>© {new Date().getFullYear()} Welland. {settings.legalNote}</p>
          <div className="flex flex-wrap gap-5">
            <Link to="/shop" className="hover:text-white transition-colors">Delivery &amp; Assembly</Link>
            <Link to="/custom" className="hover:text-white transition-colors">Returns &amp; Care</Link>
            <Link to="/login" className="hover:text-white transition-colors">Privacy &amp; Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
