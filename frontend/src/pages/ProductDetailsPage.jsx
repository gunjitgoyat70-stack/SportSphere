import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Check,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { PageLoader } from '../components/common/Skeletons';
import EmptyState from '../components/common/EmptyState';
import ProductImage from '../components/common/ProductImage';
import ProductCard from '../components/product/ProductCard';
import { formatDate, formatINR, getDiscountPercent, getEffectivePrice, trackViewedProduct } from '../utils/formatters';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/products/${id}`);
        if (!active) return;
        const p = data.product;
        setProduct(p);
        setReviews(data.reviews || []);
        setRelated(data.related || []);
        setSelectedSize(p.sizes?.[0] || '');
        setSelectedColor(p.colors?.[0] || '');
        setQuantity(1);
        trackViewedProduct(p);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Product not found.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      active = false;
    };
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please login to write a product review.', 'info');
      return;
    }
    if (!reviewComment.trim()) {
      showToast('Please enter your review comment.', 'error');
      return;
    }

    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/products/${id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviews(data.reviews || []);
      setProduct((prev) => ({
        ...prev,
        rating: data.rating ?? prev.rating,
        numReviews: data.numReviews ?? prev.numReviews,
      }));
      setReviewComment('');
      showToast('Thank you! Your review has been published.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not submit review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <PageLoader text="Loading gear specifications..." />;
  if (error || !product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState title="Product Unavailable" description={error || 'This product could not be found.'} actionLabel="Back to Shop" actionTo="/shop" />
      </div>
    );
  }

  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product.price, product.discountPrice);
  const categoryName = typeof product.category === 'string' ? product.category : product.category?.name || 'Sports Gear';
  const outOfStock = product.stock <= 0;
  const wishlisted = isInWishlist(product._id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-6 flex-wrap">
        <Link to="/" className="hover:text-[#101827]">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to={`/shop?category=${encodeURIComponent(categoryName)}`} className="hover:text-[#101827]">
          {categoryName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-[#101827] font-semibold truncate">{product.name}</span>
      </nav>

      {/* Product Main Card */}
      <div className="rounded-3xl bg-white border border-slate-200/80 shadow-card p-6 sm:p-10 grid lg:grid-cols-12 gap-10">
        {/* Image Column */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#F5F6F8] border border-slate-100">
            <ProductImage
              src={product.image}
              alt={product.name}
              category={categoryName}
              className="h-full w-full object-cover"
            />
            {discountPct > 0 && (
              <span className="absolute top-4 left-4 rounded-xl bg-[#FF6B2C] px-3 py-1.5 text-xs font-extrabold text-white shadow-sm">
                SAVE {discountPct}%
              </span>
            )}
          </div>
        </div>

        {/* Details Column */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF6B2C]">
              {product.brand} • {product.subcategory || categoryName}
            </span>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                outOfStock ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {outOfStock ? 'Out of Stock' : `${product.stock} In Stock`}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-[#101827] leading-tight">
            {product.name}
          </h1>

          {/* Rating */}
          <div className="flex items-center gap-3 mt-3 mb-5">
            <div className="flex items-center gap-1 text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${i < Math.round(product.rating || 4.5) ? 'fill-current' : 'text-slate-200'}`}
                />
              ))}
            </div>
            <span className="text-sm font-bold text-[#101827]">{Number(product.rating || 4.5).toFixed(1)}</span>
            <span className="text-xs text-slate-500">({product.numReviews || reviews.length} customer reviews)</span>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3 pb-5 border-b border-slate-100">
            <span className="text-3xl font-extrabold text-[#101827]">{formatINR(effectivePrice)}</span>
            {discountPct > 0 && (
              <>
                <span className="text-lg text-slate-400 line-through">{formatINR(product.price)}</span>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                  Save {formatINR(product.price - effectivePrice)}
                </span>
              </>
            )}
          </div>

          <p className="text-sm text-slate-600 leading-relaxed my-5">{product.description}</p>

          {/* Sizes */}
          {product.sizes?.length > 0 && (
            <div className="mb-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Select Size: <span className="text-[#101827]">{selectedSize}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                      selectedSize === size
                        ? 'bg-[#101827] text-white border-[#101827]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-[#FF6B2C]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Colors */}
          {product.colors?.length > 0 && (
            <div className="mb-6">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Color Variant: <span className="text-[#101827]">{selectedColor}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                      selectedColor === color
                        ? 'bg-[#FFF0E9] text-[#FF6B2C] border-[#FF6B2C]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {selectedColor === color && <Check className="h-3.5 w-3.5" />}
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + CTA */}
          <div className="flex flex-wrap items-center gap-3 mt-auto">
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-[#F5F6F8]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-slate-600 hover:text-[#101827]"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-bold text-[#101827]">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                className="p-3 text-slate-600 hover:text-[#101827]"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product, quantity, selectedSize, selectedColor)}
              className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl py-3.5 px-6 text-sm font-bold transition-all ${
                outOfStock
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  : 'bg-[#FF6B2C] text-white hover:bg-[#E85A1B] shadow-orangeGlow'
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              <span>{outOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label="Toggle wishlist"
              className={`p-3.5 rounded-xl border transition-all ${
                wishlisted
                  ? 'bg-[#FFF0E9] border-[#FF6B2C] text-[#FF6B2C]'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-[#101827]'
              }`}
            >
              <Heart className={`h-5 w-5 ${wishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-6 pt-5 border-t border-slate-100 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-[#FF6B2C]" />
              <span>Free shipping over ₹1,999</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#FF6B2C]" />
              <span>100% Authentic Brand Warranty</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-12 grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 rounded-3xl bg-white p-6 sm:p-8 border border-slate-200/80 shadow-card h-fit">
          <h2 className="font-display text-2xl font-extrabold uppercase text-[#101827] mb-2">Write a Review</h2>
          <p className="text-xs text-slate-500 mb-5">Share field performance feedback with fellow athletes.</p>

          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Rating</label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setReviewRating(num)}
                    className={`p-2 rounded-lg border transition-colors ${
                      reviewRating >= num
                        ? 'bg-amber-50 border-amber-300 text-amber-500'
                        : 'bg-slate-50 border-slate-200 text-slate-300'
                    }`}
                  >
                    <Star className={`h-5 w-5 ${reviewRating >= num ? 'fill-current' : ''}`} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Your Review</label>
              <textarea
                rows={4}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="How was the grip, weight balance, or durability?"
                className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:border-[#FF6B2C]"
              />
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="w-full rounded-xl bg-[#101827] py-3 text-sm font-bold text-white hover:bg-[#FF6B2C] transition-colors disabled:opacity-50"
            >
              {submittingReview ? 'Submitting...' : isAuthenticated ? 'Publish Review' : 'Login to Submit Review'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl font-extrabold uppercase text-[#101827]">
            Customer Reviews ({reviews.length})
          </h2>

          {reviews.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 border border-slate-200 text-center text-sm text-slate-500">
              No reviews yet. Be the first athlete to review this gear!
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev._id} className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className="h-8 w-8 rounded-full bg-[#101827] text-white text-xs font-bold flex items-center justify-center">
                      {(rev.name || 'A')[0]}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#101827]">{rev.name || 'SportSphere Customer'}</p>
                      <p className="text-[11px] text-slate-400">{formatDate(rev.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="font-display text-3xl font-extrabold uppercase text-[#101827] mb-6">
            Similar {categoryName}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p, idx) => (
              <ProductCard key={p._id} product={p} index={idx} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
