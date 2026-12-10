import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes } from 'react-router';
import Header from './components/Header/Header';
import Footer from './components/Footer/Footer';
import PageSkeleton from './components/Skeleton/PageSkeleton';
import { useProductStore } from './store/productStore';
import ScrollToTop from './components/ScrollToTop/ScrollToTop';
import HomePage from './pages/HomePage/HomePage';
import './App.css';

// Every page except Home loads when it is first visited. The skeleton shows while it loads.
const ProductsPage = lazy(() => import('./pages/ProductsPage/ProductsPage'));
const CartPage = lazy(() => import('./pages/CartPage/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage/CheckoutPage'));
const OurStoryPage = lazy(() => import('./pages/OurStoryPage/OurStoryPage'));
const JournalPage = lazy(() => import('./pages/JournalPage/JournalPage'));
const ArticlePage = lazy(() => import('./pages/ArticlePage/ArticlePage'));
const ContactPage = lazy(() => import('./pages/ContactPage/ContactPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage/NotFoundPage'));

export default function App() {
  // Load the products from the server once, when the website starts
  useEffect(() => {
    void useProductStore.getState().loadProducts();
  }, []);
  return (
    <div className="app-shell">
      <ScrollToTop />
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <Header />
      <main id="main">
        <Suspense fallback={<PageSkeleton />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/our-story" element={<OurStoryPage />} />
            <Route path="/journal" element={<JournalPage />} />
            <Route path="/journal/:slug" element={<ArticlePage />} />
            <Route path="/contact" element={<ContactPage />} />
            {/* Any other address */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
