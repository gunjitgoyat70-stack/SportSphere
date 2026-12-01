import { useEffect, useState } from 'react';
import { Package, Truck, XCircle } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { PageLoader } from '../components/common/Skeletons';
import EmptyState from '../components/common/EmptyState';
import { formatDate, formatINR, ORDER_STATUS_STYLES } from '../utils/formatters';

const STATUS_TIMELINE = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

export default function OrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/orders/my');
      setOrders(data.orders || []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    try {
      const { data } = await api.put(`/orders/${orderId}/cancel`);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      showToast('Order cancelled and stock restored.', 'info');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not cancel order.', 'error');
    }
  };

  if (loading) return <PageLoader text="Fetching your order history..." />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B2C]">Track &amp; Manage</span>
        <h1 className="font-display text-4xl font-extrabold uppercase text-[#101827] mt-1">My Orders</h1>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders placed yet"
          description="Once you order sports equipment, you can track its live delivery progress right here."
          actionLabel="Start Shopping"
          actionTo="/shop"
        />
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const currentStep = STATUS_TIMELINE.indexOf(order.status);
            const canCancel = ['Pending', 'Confirmed'].includes(order.status);

            return (
              <div key={order._id} className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200/80 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <p className="text-xs text-slate-500 font-medium">
                      Order ID: <span className="font-mono font-bold text-[#101827]">{order._id}</span>
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">Placed on {formatDate(order.createdAt)} • {order.paymentMethod}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${
                        ORDER_STATUS_STYLES[order.status] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="text-lg font-extrabold text-[#101827]">{formatINR(order.totalAmount)}</span>
                  </div>
                </div>

                {/* Progress Tracker */}
                {order.status !== 'Cancelled' && (
                  <div className="my-5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 mb-2">
                      {STATUS_TIMELINE.map((step, idx) => (
                        <span key={step} className={idx <= currentStep ? 'text-[#FF6B2C]' : ''}>
                          {step}
                        </span>
                      ))}
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-[#FF6B2C] transition-all duration-500 rounded-full"
                        style={{ width: `${Math.max(10, ((currentStep + 1) / STATUS_TIMELINE.length) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Items */}
                <div className="space-y-2.5 my-4">
                  {order.items?.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm py-1.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="h-7 w-7 rounded-lg bg-[#F5F6F8] text-xs font-bold flex items-center justify-center text-[#101827]">
                          {item.quantity}x
                        </span>
                        <div className="truncate">
                          <p className="font-semibold text-[#101827] truncate">{item.name}</p>
                          <p className="text-xs text-slate-500">
                            {item.size ? `Size: ${item.size}` : ''} {item.color ? `• ${item.color}` : ''}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-[#101827] shrink-0">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-[#FF6B2C]" />
                    <span>
                      Delivering to: <strong className="text-[#101827]">{order.shippingAddress?.city}, {order.shippingAddress?.state}</strong> ({order.shippingAddress?.postalCode})
                    </span>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => handleCancelOrder(order._id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
