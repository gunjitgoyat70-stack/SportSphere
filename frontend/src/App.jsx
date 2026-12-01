import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Bot } from 'lucide-react';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';
import AiAssistantModal from './components/ai/AiAssistantModal';

import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import CategoriesPage from './pages/CategoriesPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CartPage from './pages/CartPage';
import WishlistPage from './pages/WishlistPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import ProfilePage from './pages/ProfilePage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import FaqPage from './pages/FaqPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import NotFoundPage from './pages/NotFoundPage';

function AppShell() {
  const [aiOpen, setAiOpen] = useState(false);
  const [aiInitialPrompt, setAiInitialPrompt] = useState('');

  const handleOpenAI = (prompt = '') => {
    setAiInitialPrompt(typeof prompt === 'string' ? prompt : '');
    setAiOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F6F8]">
      <Navbar onOpenAI={() => handleOpenAI('')} />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage onOpenAI={handleOpenAI} />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/product/:id" element={<ProductDetailsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <OrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireAdmin>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer />

      {/* Floating AI Assistant Trigger */}
      <button
        type="button"
        onClick={() => handleOpenAI('')}
        aria-label="Open SportSphere AI Assistant"
        className="fixed bottom-6 left-6 z-40 inline-flex items-center gap-2 rounded-2xl bg-[#101827] border border-white/15 px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-2xl hover:bg-[#FF6B2C] transition-all"
      >
        <Bot className="h-5 w-5 text-[#FF6B2C] group-hover:text-white" />
        <span className="hidden sm:inline">AI Gear Assistant</span>
      </button>

      <AiAssistantModal
        isOpen={aiOpen}
        onClose={() => {
          setAiOpen(false);
          setAiInitialPrompt('');
        }}
        initialPrompt={aiInitialPrompt}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <AppShell />
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
