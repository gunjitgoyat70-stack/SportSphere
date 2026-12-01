import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { SPORTS_CATEGORIES } from '../../data/categoriesData';

export default function Footer() {
  return (
    <footer className="bg-[#101827] text-slate-300 border-t border-white/10">
      {/* Value Strip */}
      <div className="border-b border-white/10 bg-[#151F32]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-[#FF6B2C]/15 text-[#FF6B2C] flex items-center justify-center shrink-0">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Pan-India Express Delivery</p>
              <p className="text-xs text-slate-400">Free shipping on orders above ₹1,999</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-[#FF6B2C]/15 text-[#FF6B2C] flex items-center justify-center shrink-0">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">AI-Powered Gear Advisor</p>
              <p className="text-xs text-slate-400">Smart budget & skill-matched picks</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-[#FF6B2C]/15 text-[#FF6B2C] flex items-center justify-center shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">100% Authentic Pro Gear</p>
              <p className="text-xs text-slate-400">Verified brands & 14-day easy returns</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <Link to="/" className="inline-block mb-4">
            <BrandLogo dark />
          </Link>
          <p className="text-sm text-slate-400 leading-relaxed mb-5">
            India&apos;s next-generation AI-powered sports equipment storefront built for athletes, weekend warriors, and pro academies.
          </p>
          <div className="space-y-2 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#FF6B2C]" />
              <span>Indiranagar Sports Hub, Bengaluru 560038</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-[#FF6B2C]" />
              <span>+91 80 4123 9800</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#FF6B2C]" />
              <span>support@sportssphere.in</span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Shop Sports</h4>
          <ul className="space-y-2.5 text-sm">
            {SPORTS_CATEGORIES.slice(0, 6).map((cat) => (
              <li key={cat.slug}>
                <Link
                  to={`/shop?category=${encodeURIComponent(cat.name)}`}
                  className="text-slate-400 hover:text-[#FF6B2C] transition-colors"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Customer Care</h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/orders" className="text-slate-400 hover:text-[#FF6B2C] transition-colors">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link to="/wishlist" className="text-slate-400 hover:text-[#FF6B2C] transition-colors">
                Saved Wishlist
              </Link>
            </li>
            <li>
              <Link to="/faq" className="text-slate-400 hover:text-[#FF6B2C] transition-colors">
                Frequently Asked Questions
              </Link>
            </li>
            <li>
              <Link to="/about" className="text-slate-400 hover:text-[#FF6B2C] transition-colors">
                About SportSphere
              </Link>
            </li>
            <li>
              <Link to="/contact" className="text-slate-400 hover:text-[#FF6B2C] transition-colors">
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Quick Account</h4>
          <ul className="space-y-2.5 text-sm mb-6">
            <li>
              <Link to="/login" className="text-slate-400 hover:text-[#FF6B2C] transition-colors">
                Customer Login
              </Link>
            </li>
            <li>
              <Link to="/register" className="text-slate-400 hover:text-[#FF6B2C] transition-colors">
                Create Account
              </Link>
            </li>
            <li>
              <Link to="/profile" className="text-slate-400 hover:text-[#FF6B2C] transition-colors">
                Profile Settings
              </Link>
            </li>
            <li>
              <Link to="/cart" className="text-slate-400 hover:text-[#FF6B2C] transition-colors">
                View Cart
              </Link>
            </li>
          </ul>
          <div className="rounded-xl bg-[#252B36] p-3.5 border border-white/5">
            <p className="text-xs font-semibold text-white mb-1">Checkout Modes</p>
            <p className="text-[11px] text-slate-400">
              Cash on Delivery &amp; Simulated Online Payment supported for demo &amp; assessment testing.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-white/10 py-5 px-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} SportSphere AI-Powered Sports Equipment Platform. Built for AI for Commerce Assessment.
      </div>
    </footer>
  );
}
