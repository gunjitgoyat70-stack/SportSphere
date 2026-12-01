import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Bot,
  Flame,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Zap,
} from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/product/ProductCard';
import { ProductGridSkeleton } from '../components/common/Skeletons';
import { FEATURED_BRANDS, SPORTS_CATEGORIES } from '../data/categoriesData';
import { useToast } from '../context/ToastContext';
import { getBrowsingHistory } from '../utils/formatters';

const TESTIMONIALS = [
  {
    name: 'Rohan Deshmukh',
    role: 'Club Cricketer, Pune',
    quote:
      'Asked the SportSphere AI assistant for an English willow bat under ₹5,000 and got the exact weight & sweet-spot match. Delivered in 2 days.',
    rating: 5,
  },
  {
    name: 'Ananya Nair',
    role: 'State Badminton Player, Kochi',
    quote:
      'The Yonex racket and court shoes I ordered arrived factory-sealed with genuine holograms. Best sports store UI I have used in India.',
    rating: 5,
  },
  {
    name: 'Vikramjit Singh',
    role: 'Strength Coach, Chandigarh',
    quote:
      'Built our entire home conditioning setup—hex dumbbells, bands, and mats—without overpaying. Stock tracking and checkout are super smooth.',
    rating: 5,
  },
];

export default function HomePage({ onOpenAI }) {
  const { showToast } = useToast();
  const [trending, setTrending] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [personalized, setPersonalized] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      setLoading(true);
      try {
        const history = getBrowsingHistory();
        const [trendRes, bestRes, newRes, recRes] = await Promise.all([
          api.get('/products?sort=popularity&limit=4'),
          api.get('/products?bestSeller=true&limit=4'),
          api.get('/products?newArrival=true&limit=4'),
          api
            .get('/ai/recommendations', {
              params: {
                categories: history.categories.join(','),
                exclude: history.productIds.slice(0, 3).join(','),
                limit: 4,
              },
            })
            .catch(() => ({ data: { products: [] } })),
        ]);

        if (!active) return;
        setTrending(trendRes.data?.products || []);
        setBestSellers(bestRes.data?.products || []);
        setNewArrivals(newRes.data?.products || []);
        setPersonalized(recRes.data?.products || []);
      } catch {
        // Handled cleanly with empty states
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    showToast('Subscribed! Welcome to the SportSphere Insider Club.');
    setNewsletterEmail('');
  };

  return (
    <div className="bg-[#F5F6F8]">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#101827] text-white hero-grid-pattern">
        <div className="absolute -top-28 -right-28 h-96 w-96 rounded-full bg-[#FF6B2C]/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 grid lg:grid-cols-12 gap-10 items-center relative z-10">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#FF6B2C]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI-Powered Sports Commerce</span>
            </div>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight leading-[0.95]">
              Gear Up. <br />
              <span className="text-[#FF6B2C]">Play Hard.</span> <br />
              Win Big.
            </h1>

            <p className="text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed">
              Match-grade cricket willow, FIFA-spec footballs, pro carbon badminton rackets, and athletic footwear—curated with an intelligent AI Gear Advisor tailored to your sport and budget.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-7 py-3.5 text-sm sm:text-base font-bold text-white hover:bg-[#E85A1B] transition-all shadow-orangeGlow"
              >
                <span>Shop Now</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <button
                type="button"
                onClick={() => onOpenAI()}
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/20 px-6 py-3.5 text-sm sm:text-base font-bold text-white hover:bg-white/20 transition-all backdrop-blur-sm"
              >
                <Bot className="h-4 w-4 text-[#FF6B2C]" />
                <span>Launch AI Gear Finder</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10 max-w-md">
              <div>
                <p className="text-2xl font-extrabold text-white">32+</p>
                <p className="text-xs text-slate-400">Pro Gear SKUs</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[#FF6B2C]">8</p>
                <p className="text-xs text-slate-400">Core Sports</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white">4.8★</p>
                <p className="text-xs text-slate-400">Athlete Rating</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-6 relative"
          >
            <div className="relative rounded-3xl overflow-hidden border border-white/15 shadow-2xl bg-[#252B36] aspect-[4/3]">
              <img
                src="https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1200&q=85"
                alt="Athletes training with professional sports equipment"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101827] via-transparent to-transparent opacity-80" />
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl glass-dark border border-white/10 p-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF6B2C]">Smart Budget Picks</p>
                  <p className="text-sm font-semibold text-white">
                    &ldquo;Suggest cricket bats under ₹2,000&rdquo;
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenAI('Suggest cricket bats under ₹2000')}
                  className="rounded-xl bg-[#FF6B2C] px-4 py-2 text-xs font-bold text-white hover:bg-[#E85A1B] transition-colors"
                >
                  Try AI Query
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* EXPLORE CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B2C]">8 Specialized Arenas</span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-[#101827] mt-1">
              Explore Categories
            </h2>
          </div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#101827] hover:text-[#FF6B2C] transition-colors"
          >
            <span>View All Categories</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SPORTS_CATEGORIES.map((cat, idx) => (
            <motion.div
              key={cat.slug}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.25, delay: idx * 0.04 }}
            >
              <Link
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="group relative block h-52 rounded-2xl overflow-hidden bg-[#101827] shadow-card hover:shadow-cardHover transition-all"
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-cover opacity-70 group-hover:scale-105 group-hover:opacity-80 transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101827] via-[#101827]/40 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#FF6B2C] text-white mb-1.5">
                    {cat.subcategories.length} Subcategories
                  </span>
                  <h3 className="text-lg font-extrabold text-white group-hover:text-[#FF6B2C] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-300 line-clamp-1">{cat.subcategories.join(', ')}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* TRENDING PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="flex items-end justify-between mb-7">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#FF6B2C]">
              <Flame className="h-4 w-4" />
              <span>Most Viewed This Week</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-[#101827] mt-1">
              Trending Products
            </h2>
          </div>
          <Link to="/shop?sort=popularity" className="text-sm font-bold text-[#101827] hover:text-[#FF6B2C] inline-flex items-center gap-1">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trending.map((product, i) => (
              <ProductCard key={product._id} product={product} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* AI SHOPPING ASSISTANT PROMOTIONAL SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="relative rounded-3xl bg-gradient-to-br from-[#101827] via-[#172236] to-[#252B36] text-white p-8 sm:p-12 overflow-hidden shadow-2xl border border-white/10">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#FF6B2C]/25 blur-3xl pointer-events-none" />
          <div className="grid lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#FF6B2C]/20 border border-[#FF6B2C]/40 px-3.5 py-1 text-xs font-bold text-[#FF6B2C] uppercase tracking-wider">
                <Bot className="h-4 w-4" />
                <span>SportSphere AI Concierge</span>
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight">
                Not Sure What Fits Your <span className="text-[#FF6B2C]">Game &amp; Budget?</span>
              </h2>
              <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
                Ask our AI Shopping Assistant in plain English. It queries live MongoDB inventory, filters by your INR budget, compares ratings, and recommends exact gear in seconds.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                {[
                  'Suggest cricket bats under ₹2000',
                  'Best running shoes under ₹4500',
                  'Badminton racket for smash play',
                  'Home gym dumbbells under ₹2500',
                ].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => onOpenAI(prompt)}
                    className="rounded-xl bg-white/10 hover:bg-[#FF6B2C] border border-white/15 px-3.5 py-2 text-xs font-semibold text-white transition-all"
                  >
                    &ldquo;{prompt}&rdquo;
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-3 bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#FF6B2C] flex items-center justify-center shrink-0">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">Interactive Product Finder</p>
                  <p className="text-xs text-slate-400">Sport + Skill Level + Max Budget</p>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Get personalized recommendations backed by real stock checks, customer ratings, and discount pricing.
              </p>
              <button
                type="button"
                onClick={() => onOpenAI()}
                className="mt-1 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] py-3 text-sm font-bold text-white hover:bg-[#E85A1B] transition-all shadow-orangeGlow"
              >
                <Bot className="h-4 w-4" />
                <span>Chat With AI Assistant</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="flex items-end justify-between mb-7">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#FF6B2C]">
              <Award className="h-4 w-4" />
              <span>Athlete Favorites</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-[#101827] mt-1">
              Best Sellers
            </h2>
          </div>
          <Link to="/shop?sort=rating" className="text-sm font-bold text-[#101827] hover:text-[#FF6B2C] inline-flex items-center gap-1">
            Shop Best Sellers <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.map((product, i) => (
              <ProductCard key={product._id} product={product} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* NEW ARRIVALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="flex items-end justify-between mb-7">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#FF6B2C]">
              <Zap className="h-4 w-4" />
              <span>Fresh Drop</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-[#101827] mt-1">
              New Arrivals
            </h2>
          </div>
          <Link to="/shop?sort=newest" className="text-sm font-bold text-[#101827] hover:text-[#FF6B2C] inline-flex items-center gap-1">
            Explore New <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((product, i) => (
              <ProductCard key={product._id} product={product} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* PERSONALIZED AI SUGGESTIONS */}
      {personalized.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="flex items-end justify-between mb-7">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#FF6B2C]">
                <TrendingUp className="h-4 w-4" />
                <span>Personalized For You</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-[#101827] mt-1">
                Smart Recommendations
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {personalized.map((product, i) => (
              <ProductCard key={product._id} product={product} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* FEATURED SPORTS BRANDS */}
      <section className="bg-white border-y border-slate-200/80 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B2C]">Trusted Performance</span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-[#101827] mt-1">
              Featured Sports Brands
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {FEATURED_BRANDS.map((brand) => (
              <Link
                key={brand.name}
                to={`/shop?search=${encodeURIComponent(brand.name.split(' ')[0])}`}
                className="group rounded-2xl bg-[#F5F6F8] border border-slate-200/80 p-5 text-center hover:bg-[#101827] hover:border-[#101827] transition-all"
              >
                <p className="font-display text-xl font-extrabold uppercase tracking-wide text-[#101827] group-hover:text-white transition-colors">
                  {brand.name}
                </p>
                <p className="text-xs text-slate-500 group-hover:text-[#FF6B2C] mt-1 font-medium transition-colors">
                  {brand.specialty}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CUSTOMER TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B2C]">Athlete Reviews</span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-[#101827] mt-1">
            Loved Across Indian Grounds
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="rounded-2xl bg-white p-6 shadow-card border border-slate-200/80 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <Quote className="h-6 w-6 text-[#FF6B2C]/30" />
                </div>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">&ldquo;{t.quote}&rdquo;</p>
              </div>
              <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-[#101827] text-white font-bold flex items-center justify-center text-sm">
                  {t.name[0]}
                </div>
                <div>
                  <p className="text-sm font-bold text-[#101827]">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* NEWSLETTER SUBSCRIPTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-3xl bg-[#FF6B2C] text-white p-8 sm:p-12 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-orangeGlow">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest bg-black/15 px-3 py-1 rounded-full mb-3">
              <ShieldCheck className="h-4 w-4" />
              <span>SportSphere Insider Club</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase">
              Get ₹500 Off Your First Pro Gear Order
            </h2>
            <p className="text-white/90 text-sm mt-2">
              Subscribe for limited edition drops, tournament guides, and AI-curated seasonal discounts.
            </p>
          </div>
          <form onSubmit={handleNewsletter} className="w-full lg:w-auto flex flex-col sm:flex-row gap-3 min-w-[300px] sm:min-w-[420px]">
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 rounded-xl bg-white text-[#101827] px-4 py-3.5 text-sm font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#101827]"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#101827] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#252B36] transition-colors shrink-0"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
