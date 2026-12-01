import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Layers } from 'lucide-react';
import { SPORTS_CATEGORIES } from '../data/categoriesData';

export default function CategoriesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-10">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FF6B2C]">
          <Layers className="h-4 w-4" />
          <span>Complete Sports Directory</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-[#101827] mt-1">
          Product Categories
        </h1>
        <p className="text-slate-600 mt-2 text-sm sm:text-base">
          Select a sport or drill straight into a specialized subcategory to find pro-tested equipment.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
        {SPORTS_CATEGORIES.map((cat, idx) => (
          <motion.div
            key={cat.slug}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: idx * 0.04 }}
            className="rounded-3xl bg-white border border-slate-200/80 shadow-card overflow-hidden flex flex-col sm:flex-row"
          >
            <div className="sm:w-48 h-48 sm:h-auto shrink-0 relative bg-[#101827]">
              <img src={cat.image} alt={cat.name} loading="lazy" className="h-full w-full object-cover opacity-85" />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <h2 className="font-display text-2xl font-extrabold uppercase text-[#101827]">{cat.name}</h2>
                <p className="text-xs text-slate-500 mt-1 mb-4 leading-relaxed">{cat.tagline}</p>

                <div className="flex flex-wrap gap-1.5 mb-5">
                  {cat.subcategories.map((sub) => (
                    <Link
                      key={sub}
                      to={`/shop?category=${encodeURIComponent(cat.name)}&subcategory=${encodeURIComponent(sub)}`}
                      className="rounded-lg bg-[#F5F6F8] border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-[#FF6B2C] hover:text-white hover:border-[#FF6B2C] transition-colors"
                    >
                      {sub}
                    </Link>
                  ))}
                </div>
              </div>

              <Link
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FF6B2C] hover:text-[#E85A1B]"
              >
                <span>Shop All {cat.name}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
