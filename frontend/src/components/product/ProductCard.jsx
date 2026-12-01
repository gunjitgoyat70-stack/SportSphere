import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatINR, getDiscountPercent, getEffectivePrice } from '../../utils/formatters';
import ProductImage from '../common/ProductImage';

export default function ProductCard({ product, index = 0 }) {
  const { addToCart, toggleWishlist, isInWishlist } = useCart();

  if (!product) return null;

  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product.price, product.discountPrice);
  const wishlisted = isInWishlist(product._id);
  const outOfStock = (product.stock ?? 0) <= 0;
  const categoryName = typeof product.category === 'string' ? product.category : product.category?.name || 'Sports Gear';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.04, 0.25) }}
      whileHover={{ y: -4 }}
      className="group relative flex flex-col rounded-2xl bg-white border border-slate-200/75 shadow-card hover:shadow-cardHover transition-all duration-300 overflow-hidden"
    >
      {/* Image area */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5F6F8]">
        <Link to={`/product/${product._id}`} className="block h-full w-full">
          <ProductImage
            src={product.image}
            alt={product.name}
            category={categoryName}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 pointer-events-none">
          {discountPct > 0 && (
            <span className="rounded-lg bg-[#FF6B2C] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              -{discountPct}%
            </span>
          )}
          {outOfStock ? (
            <span className="rounded-lg bg-[#101827]/90 px-2.5 py-1 text-[11px] font-semibold text-white">
              Out of Stock
            </span>
          ) : product.stock <= 5 ? (
            <span className="rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white">
              Only {product.stock} left
            </span>
          ) : product.isNewArrival ? (
            <span className="rounded-lg bg-[#101827] px-2.5 py-1 text-[11px] font-bold text-white">
              NEW
            </span>
          ) : null}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product);
          }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 h-9 w-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all shadow-sm ${
            wishlisted
              ? 'bg-[#FF6B2C] text-white'
              : 'bg-white/90 text-[#101827] hover:bg-[#101827] hover:text-white'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B2C] truncate">
            {product.brand || categoryName}
          </span>
          <div className="flex items-center gap-1 text-xs font-semibold text-slate-700 shrink-0">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{Number(product.rating || 4.5).toFixed(1)}</span>
            <span className="text-slate-400 font-normal">({product.numReviews || 0})</span>
          </div>
        </div>

        <Link
          to={`/product/${product._id}`}
          className="text-sm sm:text-[15px] font-bold text-[#101827] hover:text-[#FF6B2C] transition-colors line-clamp-2 leading-snug mb-1"
        >
          {product.name}
        </Link>

        <p className="text-xs text-slate-500 mb-3 truncate">{product.subcategory || categoryName}</p>

        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-lg font-extrabold text-[#101827]">{formatINR(effectivePrice)}</span>
            {discountPct > 0 && (
              <span className="text-xs text-slate-400 line-through font-medium">{formatINR(product.price)}</span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product, 1)}
            aria-label={`Add ${product.name} to cart`}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
              outOfStock
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-[#101827] text-white hover:bg-[#FF6B2C] shadow-sm'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>{outOfStock ? 'Sold Out' : 'Add'}</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
