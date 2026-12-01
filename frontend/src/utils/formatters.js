export const formatINR = (amount) => {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const getDiscountPercent = (price, discountPrice) => {
  if (!discountPrice || discountPrice >= price || price <= 0) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
};

export const getEffectivePrice = (product) => {
  if (!product) return 0;
  return product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price
    ? product.discountPrice
    : product.price;
};

export const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const ORDER_STATUS_STYLES = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Confirmed: 'bg-sky-100 text-sky-800 border-sky-200',
  Processing: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  Shipped: 'bg-purple-100 text-purple-800 border-purple-200',
  Delivered: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-rose-100 text-rose-800 border-rose-200',
};

const HISTORY_KEY = 'sportssphere_browsing_history';

export const trackViewedProduct = (product) => {
  if (!product?._id) return;
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : { productIds: [], categories: [], brands: [] };

    const productIds = [product._id, ...(parsed.productIds || []).filter((id) => id !== product._id)].slice(0, 12);
    const catName = typeof product.category === 'string' ? product.category : product.category?.name;
    const categories = catName
      ? [catName, ...(parsed.categories || []).filter((c) => c !== catName)].slice(0, 6)
      : parsed.categories || [];
    const brands = product.brand
      ? [product.brand, ...(parsed.brands || []).filter((b) => b !== product.brand)].slice(0, 6)
      : parsed.brands || [];

    localStorage.setItem(HISTORY_KEY, JSON.stringify({ productIds, categories, brands }));
  } catch {
    // Ignore storage errors
  }
};

export const getBrowsingHistory = () => {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : { productIds: [], categories: [], brands: [] };
  } catch {
    return { productIds: [], categories: [], brands: [] };
  }
};
