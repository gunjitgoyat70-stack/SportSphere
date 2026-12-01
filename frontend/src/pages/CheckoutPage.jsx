import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, CheckCircle2, CreditCard, Lock, MapPin, ShieldAlert } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import EmptyState from '../components/common/EmptyState';
import { formatINR, getEffectivePrice } from '../utils/formatters';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cartItems, cartSubtotal, clearCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    addressLine: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    postalCode: user?.address?.postalCode || '',
  });
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  const shippingFee = cartSubtotal >= 1999 || cartSubtotal === 0 ? 0 : 149;
  const totalAmount = cartSubtotal + shippingFee;

  if (placedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-14">
        <div className="rounded-3xl bg-white p-8 sm:p-10 shadow-cardHover border border-slate-200 text-center space-y-5">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <span className="inline-block rounded-full bg-[#FFF0E9] text-[#FF6B2C] px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
            Order Confirmed
          </span>
          <h1 className="font-display text-4xl font-extrabold uppercase text-[#101827]">
            Thank You For Your Order!
          </h1>
          <p className="text-sm text-slate-600">
            Order ID: <strong className="font-mono text-[#101827]">{placedOrder._id}</strong>
          </p>
          <div className="rounded-2xl bg-[#F5F6F8] p-4 text-left text-sm space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Mode</span>
              <span className="font-bold text-[#101827]">{placedOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Status</span>
              <span className="font-bold text-[#FF6B2C]">{placedOrder.status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Total Amount</span>
              <span className="font-extrabold text-[#101827]">{formatINR(placedOrder.totalAmount)}</span>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/orders"
              className="rounded-xl bg-[#FF6B2C] px-6 py-3 text-sm font-bold text-white hover:bg-[#E85A1B] shadow-orangeGlow"
            >
              Track Order
            </Link>
            <Link
              to="/shop"
              className="rounded-xl bg-[#101827] px-6 py-3 text-sm font-bold text-white hover:bg-[#252B36]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-14">
        <EmptyState
          title="No items in checkout"
          description="Add sports gear to your cart before proceeding to checkout."
          actionLabel="Go to Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!shipping.fullName || !shipping.phone || !shipping.addressLine || !shipping.city || !shipping.state || !shipping.postalCode) {
      showToast('Please fill in all shipping details.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        shippingAddress: shipping,
        paymentMethod,
        items: cartItems.map((item) => ({
          product: item.product._id,
          quantity: item.quantity,
          size: item.size || '',
          color: item.color || '',
        })),
      };

      const { data } = await api.post('/orders', payload);
      setPlacedOrder(data.order);
      await clearCart();
      showToast('Order placed successfully!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to place order. Please check stock availability.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B2C]">Secure Checkout</span>
        <h1 className="font-display text-4xl font-extrabold uppercase text-[#101827] mt-1">
          Shipping &amp; Payment
        </h1>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid lg:grid-cols-12 gap-8">
        {/* Left: Shipping + Payment */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200/80 shadow-card space-y-4">
            <h2 className="text-lg font-extrabold text-[#101827] flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#FF6B2C]" />
              Delivery Address
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={shipping.fullName}
                  onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#FF6B2C]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={shipping.phone}
                  onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#FF6B2C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Street Address / Landmark</label>
              <input
                type="text"
                required
                value={shipping.addressLine}
                onChange={(e) => setShipping({ ...shipping, addressLine: e.target.value })}
                placeholder="House No., Street, Sector / Locality"
                className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#FF6B2C]"
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">City</label>
                <input
                  type="text"
                  required
                  value={shipping.city}
                  onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#FF6B2C]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">State</label>
                <input
                  type="text"
                  required
                  value={shipping.state}
                  onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#FF6B2C]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">PIN Code</label>
                <input
                  type="text"
                  required
                  value={shipping.postalCode}
                  onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })}
                  placeholder="560038"
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#FF6B2C]"
                />
              </div>
            </div>
          </div>

          {/* Payment Selection */}
          <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200/80 shadow-card space-y-4">
            <h2 className="text-lg font-extrabold text-[#101827] flex items-center gap-2">
              <Lock className="h-5 w-5 text-[#FF6B2C]" />
              Payment Method
            </h2>

            <div className="space-y-3">
              <label
                className={`flex items-start gap-3.5 rounded-2xl border p-4 cursor-pointer transition-all ${
                  paymentMethod === 'Cash on Delivery'
                    ? 'border-[#FF6B2C] bg-[#FFF0E9]/50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Cash on Delivery"
                  checked={paymentMethod === 'Cash on Delivery'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mt-1 accent-[#FF6B2C]"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 font-bold text-[#101827] text-sm">
                    <Banknote className="h-4 w-4 text-[#FF6B2C]" />
                    Cash on Delivery (COD)
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Pay in cash or UPI upon delivery of your sports equipment.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3.5 rounded-2xl border p-4 cursor-pointer transition-all ${
                  paymentMethod === 'Simulated Online Payment'
                    ? 'border-[#FF6B2C] bg-[#FFF0E9]/50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Simulated Online Payment"
                  checked={paymentMethod === 'Simulated Online Payment'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mt-1 accent-[#FF6B2C]"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 font-bold text-[#101827] text-sm">
                    <CreditCard className="h-4 w-4 text-[#FF6B2C]" />
                    Simulated Online Payment (Demo Only)
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Marks the order as simulated-paid for testing without charging any real card or payment gateway.
                  </p>
                </div>
              </label>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 flex items-center gap-2 text-xs text-slate-600">
              <ShieldAlert className="h-4 w-4 text-[#FF6B2C] shrink-0" />
              <span>Note: Real payment gateway processing is not enabled in this assessment build.</span>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 rounded-3xl bg-white p-6 sm:p-8 border border-slate-200/80 shadow-card space-y-5">
            <h2 className="font-display text-2xl font-extrabold uppercase text-[#101827]">
              Items ({cartItems.length})
            </h2>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {cartItems.map((item) => {
                const price = getEffectivePrice(item.product);
                return (
                  <div key={item._id} className="flex items-center justify-between gap-3 text-sm border-b border-slate-100 pb-3">
                    <div className="min-w-0">
                      <p className="font-bold text-[#101827] truncate">{item.product?.name}</p>
                      <p className="text-xs text-slate-500">
                        Qty: {item.quantity} {item.size ? `• ${item.size}` : ''}
                      </p>
                    </div>
                    <span className="font-bold text-[#101827] shrink-0">{formatINR(price * item.quantity)}</span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2 text-sm pt-2">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-[#101827]">{formatINR(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charge</span>
                <span className="font-semibold text-emerald-600">
                  {shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-[#101827] pt-3 border-t border-slate-100">
                <span>Total</span>
                <span>{formatINR(totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#FF6B2C] py-3.5 text-sm font-bold text-white hover:bg-[#E85A1B] transition-all shadow-orangeGlow disabled:opacity-60"
            >
              {submitting ? 'Confirming Order...' : `Place Order (${formatINR(totalAmount)})`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
