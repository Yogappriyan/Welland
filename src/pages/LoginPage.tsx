import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';
import { useStore } from '../context/StoreContext';
import { WELLAND_IMAGES } from '../data/assets';
import { safeInternalPath } from '../utils/format';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user, signInWithGoogle, authError, clearAuthError } = useStore();
  const [submitting, setSubmitting] = useState(false);

  const returnTo = safeInternalPath(params.get('returnTo'), '/account');

  useEffect(() => {
    if (user) {
      navigate(returnTo, { replace: true });
    }
  }, [user, navigate, returnTo]);

  const handleGoogle = async () => {
    clearAuthError();
    setSubmitting(true);
    try {
      const signedIn = await signInWithGoogle();
      if (signedIn) {
        navigate(returnTo, { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white">
      {/* Left macro timber joinery image */}
      <div className="lg:col-span-6 relative min-h-[300px] lg:min-h-screen bg-[#150B04] overflow-hidden">
        <img
          src={WELLAND_IMAGES.timberJoinery}
          alt="Close-up of handcrafted Welland Indian teak and smoked walnut dovetail joinery"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#150B04]/80 via-[#150B04]/20 to-transparent" />
        <div className="relative z-10 h-full flex flex-col justify-end p-8 sm:p-12 text-white">
          <p className="font-showroom text-[12px] uppercase tracking-[0.16em] text-[#E8B48A]">
            Crafted joinery · Built to last
          </p>
          <p className="font-display font-extrabold text-[26px] sm:text-[34px] leading-tight mt-2 max-w-md">
            Your saved rooms, custom quotes and orders in one quiet place.
          </p>
        </div>
      </div>

      {/* Right clean white sign-in panel */}
      <div className="lg:col-span-6 flex items-center justify-center p-8 sm:p-12 lg:p-16">
        <div className="w-full max-w-md space-y-7">
          <Link to="/">
            <BrandMark tone="dark" />
          </Link>

          <div>
            <h1 className="font-display font-extrabold text-[30px] sm:text-[36px] tracking-[-0.02em] text-[#1A1A1A]">
              Welcome to Welland
            </h1>
            <p className="text-[15px] text-[#5C5550] mt-2 leading-relaxed">
              Sign in with Google to sync your saved furniture, submit delivery requests, and track made-to-measure quotations.
            </p>
          </div>

          {authError && (
            <div role="alert" className="p-3.5 rounded-lg border border-red-200 bg-red-50 text-[13px] text-red-900">
              {authError}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogle}
              className="w-full h-12 px-5 rounded-full border border-[#D4CFC8] bg-white hover:bg-[#F7F5F2] text-[#1A1A1A] text-[14px] font-medium flex items-center justify-center gap-3 transition-colors disabled:opacity-60"
            >
              {/* Official Google G icon */}
              <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              {submitting ? 'Opening Google sign-in...' : 'Continue with Google'}
            </button>

            <Link
              to="/shop"
              className="w-full h-12 rounded-full text-[14px] font-medium text-[#5C5550] hover:text-[#1A1A1A] flex items-center justify-center transition-colors"
            >
              Continue shopping as guest
            </Link>
          </div>

          <p className="text-[12px] text-[#8E8780] leading-relaxed">
            Guest cart and wishlist items merge automatically once after sign-in without duplicating selections.
          </p>
        </div>
      </div>
    </div>
  );
};
