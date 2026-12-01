import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/product/ProductCard';
import { ProductGridSkeleton } from '../components/common/Skeletons';
import EmptyState from '../components/common/EmptyState';
import { SPORTS_CATEGORIES } from '../data/categoriesData';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [subcategory, setSubcategory] = useState(searchParams.get('subcategory') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'popularity');

  useEffect(() => {
    setSearch(searchParams.get('search') || '');
    setCategory(searchParams.get('category') || '');
    setSubcategory(searchParams.get('subcategory') || '');
    setMinPrice(searchParams.get('minPrice') || '');
    setMaxPrice(searchParams.get('maxPrice') || '');
    setSort(searchParams.get('sort') || 'popularity');
    setPage(Number(searchParams.get('page')) || 1);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const params = { page, limit: 12, sort };
        if (search.trim()) params.search = search.trim();
        if (category) params.category = category;
        if (subcategory) params.subcategory = subcategory;
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;

        const { data } = await api.get('/products', { params });
        if (!active) return;
        setProducts(data.products || []);
        setTotal(data.total || 0);
        setPages(data.pages || 1);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Unable to load products.');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProducts();
    return () => {
      active = false;
    };
  }, [search, category, subcategory, minPrice, maxPrice, sort, page]);

  const applyFiltersToUrl = (overrides = {}) => {
    const next = {
      search: overrides.search !== undefined ? overrides.search : search,
      category: overrides.category !== undefined ? overrides.category : category,
      subcategory: overrides.subcategory !== undefined ? overrides.subcategory : subcategory,
      minPrice: overrides.minPrice !== undefined ? overrides.minPrice : minPrice,
      maxPrice: overrides.maxPrice !== undefined ? overrides.maxPrice : maxPrice,
      sort: overrides.sort !== undefined ? overrides.sort : sort,
      page: overrides.page !== undefined ? overrides.page : 1,
    };

    const sp = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined && !(k === 'page' && Number(v) === 1)) {
        sp.set(k, String(v));
      }
    });
    setSearchParams(sp);
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setSubcategory('');
    setMinPrice('');
    setMaxPrice('');
    setSort('popularity');
    setPage(1);
    setSearchParams({});
  };

  const selectedCatObj = SPORTS_CATEGORIES.find((c) => c.name === category);

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#101827] flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#FF6B2C]" />
          Filters
        </h3>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF6B2C] hover:underline"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Category Filter */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">Category</label>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => applyFiltersToUrl({ category: '', subcategory: '', page: 1 })}
            className={`w-full text-left px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
              !category ? 'bg-[#101827] text-white' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            All Sports Gear
          </button>
          {SPORTS_CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => applyFiltersToUrl({ category: cat.name, subcategory: '', page: 1 })}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                category === cat.name ? 'bg-[#FF6B2C] text-white' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Subcategory Filter */}
      {selectedCatObj && (
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">Subcategory</label>
          <div className="flex flex-wrap gap-1.5">
            {selectedCatObj.subcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() =>
                  applyFiltersToUrl({
                    subcategory: subcategory === sub ? '' : sub,
                    page: 1,
                  })
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  subcategory === sub
                    ? 'bg-[#101827] text-white border-[#101827]'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-[#FF6B2C]'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price Range Filter */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">Price Range (₹)</label>
        <div className="grid grid-cols-2 gap-2 mb-3">
          <input
            type="number"
            min="0"
            placeholder="Min ₹"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#FF6B2C]"
          />
          <input
            type="number"
            min="0"
            placeholder="Max ₹"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#FF6B2C]"
          />
        </div>
        <button
          type="button"
          onClick={() => applyFiltersToUrl({ minPrice, maxPrice, page: 1 })}
          className="w-full rounded-xl bg-[#101827] py-2 text-xs font-bold text-white hover:bg-[#FF6B2C] transition-colors"
        >
          Apply Price Filter
        </button>

        <div className="flex flex-wrap gap-1.5 mt-3">
          {[
            { label: 'Under ₹1,500', min: '', max: '1500' },
            { label: '₹1,500 - ₹4,000', min: '1500', max: '4000' },
            { label: 'Above ₹4,000', min: '4000', max: '' },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyFiltersToUrl({ minPrice: preset.min, maxPrice: preset.max, page: 1 })}
              className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#F5F6F8] text-slate-700 hover:bg-[#FFF0E9] hover:text-[#FF6B2C] transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B2C]">SportSphere Catalog</span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase text-[#101827] mt-1">
            {category || 'Shop All Sports Gear'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Showing {products.length} of {total} verified equipment items
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              applyFiltersToUrl({ search, page: 1 });
            }}
            className="relative flex-1 sm:w-64"
          >
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products or brands..."
              className="w-full rounded-xl bg-white border border-slate-200 pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-[#FF6B2C]"
            />
          </form>

          {/* Sort dropdown */}
          <select
            value={sort}
            onChange={(e) => applyFiltersToUrl({ sort: e.target.value, page: 1 })}
            className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-[#101827] focus:outline-none focus:border-[#FF6B2C]"
          >
            <option value="popularity">Sort: Popularity</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="newest">New Arrivals</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 rounded-xl bg-[#101827] px-4 py-2.5 text-sm font-bold text-white"
          >
            <Filter className="h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid lg:grid-cols-12 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 rounded-2xl bg-white p-5 shadow-card border border-slate-200/80">
            {FilterPanel}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {error ? (
            <EmptyState title="Could not load catalog" description={error} actionLabel="Retry" onAction={() => applyFiltersToUrl({})} />
          ) : loading ? (
            <ProductGridSkeleton count={8} />
          ) : products.length === 0 ? (
            <EmptyState
              title="No matching equipment found"
              description="Try clearing a filter, raising your budget range, or searching another sport."
              actionLabel="Reset All Filters"
              onAction={resetFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product, i) => (
                  <ProductCard key={product._id} product={product} index={i} />
                ))}
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => applyFiltersToUrl({ page: page - 1 })}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40 hover:border-[#FF6B2C]"
                  >
                    Prev
                  </button>
                  {Array.from({ length: pages }).map((_, idx) => {
                    const p = idx + 1;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => applyFiltersToUrl({ page: p })}
                        className={`h-10 w-10 rounded-xl text-sm font-bold transition-colors ${
                          page === p
                            ? 'bg-[#FF6B2C] text-white shadow-orangeGlow'
                            : 'bg-white border border-slate-200 text-slate-700 hover:border-[#101827]'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    disabled={page >= pages}
                    onClick={() => applyFiltersToUrl({ page: page + 1 })}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40 hover:border-[#FF6B2C]"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative ml-auto w-80 max-w-full bg-white h-full overflow-y-auto p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
}
