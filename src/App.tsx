import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StoreProvider } from './context/StoreContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { ToastHost } from './components/ToastHost';

import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { RoomPage } from './pages/RoomPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ComparePage } from './pages/ComparePage';
import { WishlistPage } from './pages/WishlistPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { LoginPage } from './pages/LoginPage';
import { AccountPage } from './pages/AccountPage';
import { OrderDetailPage } from './pages/OrderDetailPage';
import { CustomPage } from './pages/CustomPage';
import { MeasurementsPage } from './pages/MeasurementsPage';
import { ShowroomPage } from './pages/ShowroomPage';
import { AdminPage } from './pages/AdminPage';
import { NotFoundPage } from './pages/NotFoundPage';

const ScrollAndTitleManager: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname !== '/showroom') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    if (!pathname.startsWith('/product/')) {
      document.title = 'Welland | Furniture & Doors';
    }
  }, [pathname]);
  return null;
};

const AppShell: React.FC = () => {
  const { pathname } = useLocation();
  const hideChrome = pathname === '/login' || pathname === '/showroom';

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1A1A1A] overflow-x-clip">
      <ScrollAndTitleManager />
      {!hideChrome && <Header />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/search" element={<ShopPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/category/:slug" element={<ShopPage />} />
          <Route path="/room/:slug" element={<RoomPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/orders/:id" element={<OrderDetailPage />} />
          <Route path="/custom" element={<CustomPage />} />
          <Route path="/measurements" element={<MeasurementsPage />} />
          <Route path="/showroom" element={<ShowroomPage />} />
          <Route path="/admin/*" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      {!hideChrome && <Footer />}
      <CartDrawer />
      <SearchOverlay />
      <ToastHost />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </StoreProvider>
    </ErrorBoundary>
  );
}
