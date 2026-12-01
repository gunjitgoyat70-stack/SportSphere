import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { SPORTS_CATEGORIES } from '../../data/categoriesData';
import BrandLogo from '../common/BrandLogo';

export default function Navbar({ onOpenAI }) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartCount, wishlist } = useCart();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : '/shop');
    setMobileOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${
      isActive ? 'text-[#FF6B2C]' : 'text-slate-700 hover:text-[#101827]'
    }`;

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Promotional Announcement Bar */}
      <div className="bg-[#101827] text-white text-xs py-2 px-4 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <p className="font-medium tracking-wide truncate mx-auto sm:mx-0">
            <span className="text-[#FF6B2C] font-bold uppercase mr-2">Flash Drop</span>
            Free Express Delivery on orders above ₹1,999 • Use AI Gear Finder for instant pro picks
          </p>
          <div className="hidden md:flex items-center gap-4 text-slate-300 shrink-0">
            <Link to="/faq" className="hover:text-white transition-colors">
              Help & FAQ
            </Link>
            <span className="text-slate-600">|</span>
            <Link to="/contact" className="hover:text-white transition-colors">
              Track & Support
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <nav className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 sm:h-18 items-center justify-between gap-4">
            {/* Logo */}
            <Link to="/" className="shrink-0">
              <BrandLogo />
            </Link>

            {/* Desktop Links */}
            <div className="hidden lg:flex items-center gap-7">
              <NavLink to="/" className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/shop" className={navLinkClass}>
                Shop All
              </NavLink>

              {/* Categories Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setCatOpen(true)}
                onMouseLeave={() => setCatOpen(false)}
              >
                <Link
                  to="/categories"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-slate-700 hover:text-[#101827] py-2"
                >
                  Categories
                  <ChevronDown className={`h-4 w-4 transition-transform ${catOpen ? 'rotate-180' : ''}`} />
                </Link>

                <AnimatePresence>
                  {catOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.16 }}
                      className="absolute left-0 top-full w-[540px] rounded-2xl bg-white p-5 shadow-2xl border border-slate-200/90 grid grid-cols-2 gap-3"
                    >
                      {SPORTS_CATEGORIES.map((cat) => (
                        <Link
                          key={cat.slug}
                          to={`/shop?category=${encodeURIComponent(cat.name)}`}
                          onClick={() => setCatOpen(false)}
                          className="group flex flex-col rounded-xl p-2.5 hover:bg-[#F5F6F8] transition-colors"
                        >
                          <span className="text-sm font-bold text-[#101827] group-hover:text-[#FF6B2C] transition-colors">
                            {cat.name}
                          </span>
                          <span className="text-xs text-slate-500 truncate">
                            {cat.subcategories.slice(0, 3).join(' • ')}
                          </span>
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <NavLink to="/about" className={navLinkClass}>
                About
              </NavLink>
            </div>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-sm relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search bats, footballs, shoes..."
                className="w-full rounded-xl bg-[#F5F6F8] border border-slate-200 pl-10 pr-4 py-2 text-sm text-[#101827] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]/30 focus:border-[#FF6B2C] transition-all"
              />
            </form>

            {/* Right Actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={onOpenAI}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#FFF0E9] border border-[#FF6B2C]/30 px-3 py-2 text-xs font-bold text-[#FF6B2C] hover:bg-[#FF6B2C] hover:text-white transition-all"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Ask AI</span>
              </button>

              <Link
                to="/wishlist"
                aria-label="Wishlist"
                className="relative p-2.5 rounded-xl text-slate-700 hover:bg-[#F5F6F8] hover:text-[#101827] transition-colors"
              >
                <Heart className="h-5 w-5" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 rounded-full bg-[#101827] text-white text-[10px] font-bold flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <Link
                to="/cart"
                aria-label="Shopping Cart"
                className="relative p-2.5 rounded-xl text-slate-700 hover:bg-[#F5F6F8] hover:text-[#101827] transition-colors"
              >
                <ShoppingBag className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 rounded-full bg-[#FF6B2C] text-white text-[10px] font-bold flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Auth / Profile */}
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    className="flex items-center gap-2 rounded-xl bg-[#101827] text-white px-3 py-2 text-xs sm:text-sm font-semibold hover:bg-[#252B36] transition-colors"
                  >
                    <User className="h-4 w-4 text-[#FF6B2C]" />
                    <span className="hidden sm:inline max-w-[90px] truncate">{user?.name?.split(' ')[0]}</span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        onMouseLeave={() => setUserMenuOpen(false)}
                        className="absolute right-0 mt-2 w-56 rounded-2xl bg-white shadow-2xl border border-slate-200 py-2 z-50"
                      >
                        <div className="px-4 py-2.5 border-b border-slate-100">
                          <p className="text-sm font-bold text-[#101827] truncate">{user?.name}</p>
                          <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                        </div>

                        {isAdmin && (
                          <Link
                            to="/admin"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-[#FF6B2C] hover:bg-[#FFF0E9] transition-colors"
                          >
                            <LayoutDashboard className="h-4 w-4" />
                            Admin Dashboard
                          </Link>
                        )}
                        <Link
                          to="/profile"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-[#F5F6F8]"
                        >
                          <User className="h-4 w-4" />
                          My Profile
                        </Link>
                        <Link
                          to="/orders"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-[#F5F6F8]"
                        >
                          <Package className="h-4 w-4" />
                          My Orders
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setUserMenuOpen(false);
                            logout();
                            navigate('/');
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 text-left"
                        >
                          <LogOut className="h-4 w-4" />
                          Logout
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="hidden sm:inline-flex items-center justify-center rounded-xl bg-[#101827] px-4 py-2 text-sm font-bold text-white hover:bg-[#FF6B2C] transition-colors"
                >
                  Login
                </Link>
              )}

              {/* Mobile Hamburger */}
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-[#F5F6F8]"
                aria-label="Toggle Menu"
              >
                {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden overflow-hidden border-t border-slate-200 bg-white"
            >
              <div className="px-4 py-4 space-y-3">
                <form onSubmit={handleSearch} className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search sports equipment..."
                    className="w-full rounded-xl bg-[#F5F6F8] border border-slate-200 pl-10 pr-4 py-2.5 text-sm"
                  />
                </form>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    to="/"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2 text-sm font-semibold text-[#101827] hover:bg-[#F5F6F8]"
                  >
                    Home
                  </Link>
                  <Link
                    to="/shop"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2 text-sm font-semibold text-[#101827] hover:bg-[#F5F6F8]"
                  >
                    Shop All
                  </Link>
                  <Link
                    to="/categories"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2 text-sm font-semibold text-[#101827] hover:bg-[#F5F6F8]"
                  >
                    Categories
                  </Link>
                  <Link
                    to="/orders"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2 text-sm font-semibold text-[#101827] hover:bg-[#F5F6F8]"
                  >
                    My Orders
                  </Link>
                  <Link
                    to="/about"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2 text-sm font-semibold text-[#101827] hover:bg-[#F5F6F8]"
                  >
                    About Us
                  </Link>
                  <Link
                    to="/contact"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2 text-sm font-semibold text-[#101827] hover:bg-[#F5F6F8]"
                  >
                    Contact
                  </Link>
                </div>

                <div className="flex gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenAI();
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-[#FFF0E9] text-[#FF6B2C] py-2.5 text-sm font-bold"
                  >
                    <Sparkles className="h-4 w-4" />
                    AI Assistant
                  </button>
                  {!isAuthenticated && (
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 flex items-center justify-center rounded-xl bg-[#101827] text-white py-2.5 text-sm font-bold"
                    >
                      Login / Register
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
