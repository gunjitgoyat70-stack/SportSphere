import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import EmptyState from '../components/common/EmptyState';
import ProductImage from '../components/common/ProductImage';
import { PageLoader } from '../components/common/Skeletons';
import { formatINR, getEffectivePrice } from '../utils/formatters';

export default function CartPage() {
  const { cartItems, cartSubtotal, cartLoading, updateCartQuantity, removeFromCart, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (cartLoading) return <PageLoader text="Syncing your sports bag..." />;

  const shippingFee = cartSubtotal >= 1999 || cartSubtotal === 0 ? 0 : 149;
  const totalAmount = cartSubtotal + shippingFee;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B2C]">Your Kit Bag</span>
          <h1 className="font-display text-4xl font-extrabold uppercase text-[#101827] mt-1">Shopping Cart</h1>
        </div>
        {cartItems.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-bold text-rose-600 hover:underline"
          >
            Clear Entire Cart
          </button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your SportSphere cart is empty"
          description="Looks like you haven't added any sports gear yet. Browse our pro equipment catalog or ask the AI assistant."
          actionLabel="Explore Sports Gear"
          actionTo="/shop"
        />
      ) : (
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-4">
            {cartItems.map((item) => {
              const product = item.product || {};
              const unitPrice = getEffectivePrice(product);
              return (
                <div
                  key={item._id}
                  className="rounded-2xl bg-white p-4 sm:p-5 border border-slate-200/80 shadow-card flex flex-col sm:flex-row gap-4 sm:items-center"
                >
                  <Link
                    to={`/product/${product._id}`}
                    className="h-24 w-28 rounded-xl overflow-hidden bg-[#F5F6F8] shrink-0"
                  >
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B2C]">
                      {product.brand || 'SportSphere'}
                    </span>
                    <Link
                      to={`/product/${product._id}`}
                      className="block text-base font-bold text-[#101827] hover:text-[#FF6B2C] truncate"
                    >
                      {product.name}
                    </Link>
                    <div className="flex flex-wrap gap-3 text-xs text-slate-500 mt-1">
                      {item.size && <span>Size: <strong className="text-[#101827]">{item.size}</strong></span>}
                      {item.color && <span>Color: <strong className="text-[#101827]">{item.color}</strong></span>}
                    </div>
                    <p className="text-sm font-extrabold text-[#101827] mt-2">{formatINR(unitPrice)}</p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="inline-flex items-center rounded-xl border border-slate-200 bg-[#F5F6F8]">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item._id, item.quantity - 1)}
                        className="p-2 text-slate-600 hover:text-[#101827]"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-bold text-[#101827]">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item._id, item.quantity + 1)}
                        className="p-2 text-slate-600 hover:text-[#101827]"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-[85px]">
                      <p className="text-sm font-extrabold text-[#101827]">
                        {formatINR(unitPrice * item.quantity)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item._id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-4">
            <div className="sticky top-28 rounded-3xl bg-white p-6 sm:p-7 border border-slate-200/80 shadow-card space-y-5">
              <h2 className="font-display text-2xl font-extrabold uppercase text-[#101827]">Order Summary</h2>

              <div className="space-y-3 text-sm border-b border-slate-100 pb-4">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-bold text-[#101827]">{formatINR(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span className="font-bold text-emerald-600">
                    {shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}
                  </span>
                </div>
                {cartSubtotal < 1999 && (
                  <p className="text-xs text-[#FF6B2C] font-medium bg-[#FFF0E9] rounded-lg px-3 py-2">
                    Add {formatINR(1999 - cartSubtotal)} more for FREE Express Delivery!
                  </p>
                )}
              </div>

              <div className="flex justify-between items-baseline">
                <span className="text-base font-bold text-[#101827]">Total Payable</span>
                <span className="text-2xl font-extrabold text-[#101827]">{formatINR(totalAmount)}</span>
              </div>

              <button
                type="button"
                onClick={() => navigate(isAuthenticated ? '/checkout' : '/login', { state: { from: { pathname: '/checkout' } } })}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] py-3.5 text-sm font-bold text-white hover:bg-[#E85A1B] transition-all shadow-orangeGlow"
              >
                <span>{isAuthenticated ? 'Proceed to Checkout' : 'Login to Checkout'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <Link
                to="/shop"
                className="block text-center text-xs font-bold text-slate-500 hover:text-[#101827]"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
