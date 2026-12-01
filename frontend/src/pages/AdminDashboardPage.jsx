import { useEffect, useState } from 'react';
import {
  BarChart3,
  Box,
  IndianRupee,
  Layers,
  MessageSquare,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
  Users,
  Edit3,
  X,
} from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { PageLoader } from '../components/common/Skeletons';
import { formatDate, formatINR, ORDER_STATUS_STYLES } from '../utils/formatters';
import { SPORTS_CATEGORIES } from '../data/categoriesData';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const EMPTY_PRODUCT_FORM = {
  name: '',
  brand: '',
  categoryName: 'Cricket Equipment',
  subcategory: 'Cricket Bats',
  price: '',
  discountPrice: '',
  stock: '20',
  image: '',
  description: '',
  sizes: 'Standard',
  colors: 'Navy/Orange',
  isTrending: false,
  isBestSeller: false,
  isNewArrival: true,
};

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [reviews, setReviews] = useState([]);

  // Product modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);

  // Category form
  const [catForm, setCatForm] = useState({ name: '', description: '', subcategories: '' });

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [statsRes, prodRes, catRes, ordRes, custRes, revRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/products'),
        api.get('/admin/categories'),
        api.get('/admin/orders'),
        api.get('/admin/customers'),
        api.get('/admin/reviews'),
      ]);
      setStats(statsRes.data);
      setProducts(prodRes.data.products || []);
      setCategories(catRes.data.categories || []);
      setOrders(ordRes.data.orders || []);
      setCustomers(custRes.data.customers || []);
      setReviews(revRes.data.reviews || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load admin data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openNewProductModal = () => {
    setEditingProductId(null);
    setProductForm(EMPTY_PRODUCT_FORM);
    setProductModalOpen(true);
  };

  const openEditProductModal = (prod) => {
    setEditingProductId(prod._id);
    setProductForm({
      name: prod.name || '',
      brand: prod.brand || '',
      categoryName: typeof prod.category === 'string' ? prod.category : prod.category?.name || 'Cricket Equipment',
      subcategory: prod.subcategory || '',
      price: String(prod.price || ''),
      discountPrice: prod.discountPrice ? String(prod.discountPrice) : '',
      stock: String(prod.stock ?? 0),
      image: prod.image || '',
      description: prod.description || '',
      sizes: (prod.sizes || []).join(', '),
      colors: (prod.colors || []).join(', '),
      isTrending: Boolean(prod.isTrending),
      isBestSeller: Boolean(prod.isBestSeller),
      isNewArrival: Boolean(prod.isNewArrival),
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const payload = {
      name: productForm.name.trim(),
      brand: productForm.brand.trim(),
      categoryName: productForm.categoryName,
      subcategory: productForm.subcategory.trim(),
      price: Number(productForm.price),
      discountPrice: productForm.discountPrice ? Number(productForm.discountPrice) : 0,
      stock: Number(productForm.stock),
      image: productForm.image.trim(),
      description: productForm.description.trim(),
      sizes: productForm.sizes.split(',').map((s) => s.trim()).filter(Boolean),
      colors: productForm.colors.split(',').map((c) => c.trim()).filter(Boolean),
      isTrending: productForm.isTrending,
      isBestSeller: productForm.isBestSeller,
      isNewArrival: productForm.isNewArrival,
    };

    try {
      if (editingProductId) {
        await api.put(`/admin/products/${editingProductId}`, payload);
        showToast('Product updated successfully!');
      } else {
        await api.post('/admin/products', payload);
        showToast('New product added to catalog!');
      }
      setProductModalOpen(false);
      loadDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error saving product.', 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    try {
      await api.delete(`/admin/products/${id}`);
      showToast('Product deleted.', 'info');
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete product.', 'error');
    }
  };

  const handleQuickStock = async (prod, delta) => {
    const nextStock = Math.max(0, (prod.stock || 0) + delta);
    try {
      await api.put(`/admin/products/${prod._id}`, { stock: nextStock });
      setProducts((prev) => prev.map((p) => (p._id === prod._id ? { ...p, stock: nextStock } : p)));
      showToast(`Stock updated to ${nextStock}`);
    } catch {
      showToast('Failed to update stock.', 'error');
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      const { data } = await api.put(`/admin/orders/${orderId}/status`, { status });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      showToast(`Order marked as ${status}`);
      loadDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update status.', 'error');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/categories', {
        name: catForm.name.trim(),
        description: catForm.description.trim(),
        subcategories: catForm.subcategories.split(',').map((s) => s.trim()).filter(Boolean),
      });
      setCatForm({ name: '', description: '', subcategories: '' });
      showToast('Category created!');
      loadDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not create category.', 'error');
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await api.delete(`/admin/categories/${id}`);
      setCategories((prev) => prev.filter((c) => c._id !== id));
      showToast('Category removed.', 'info');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete category.', 'error');
    }
  };

  const handleDeleteReview = async (id) => {
    try {
      await api.delete(`/admin/reviews/${id}`);
      setReviews((prev) => prev.filter((r) => r._id !== id));
      showToast('Review removed.', 'info');
    } catch {
      showToast('Failed to remove review.', 'error');
    }
  };

  if (loading) return <PageLoader text="Loading Admin Command Center..." />;

  const kpis = [
    { label: 'Total Revenue', value: formatINR(stats?.totalRevenue || 0), icon: IndianRupee, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Total Orders', value: stats?.totalOrders || 0, icon: ShoppingCart, color: 'bg-sky-50 text-sky-600' },
    { label: 'Total Products', value: stats?.totalProducts || 0, icon: Box, color: 'bg-[#FFF0E9] text-[#FF6B2C]' },
    { label: 'Total Customers', value: stats?.totalCustomers || 0, icon: Users, color: 'bg-indigo-50 text-indigo-600' },
  ];

  const categoryBreakdown = stats?.salesByCategory || [];
  const maxCatRev = Math.max(1, ...categoryBreakdown.map((c) => c.revenue || 0));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B2C]">Server-Verified Admin</span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-[#101827]">
            Admin Command Center
          </h1>
        </div>
        <button
          type="button"
          onClick={openNewProductModal}
          className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-5 py-3 text-sm font-bold text-white hover:bg-[#E85A1B] shadow-orangeGlow"
        >
          <Plus className="h-4 w-4" />
          Add New Product
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 border-b border-slate-200 pb-4">
        {[
          { id: 'overview', label: 'Analytics & Overview', icon: BarChart3 },
          { id: 'products', label: `Products & Stock (${products.length})`, icon: Box },
          { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
          { id: 'categories', label: `Categories (${categories.length})`, icon: Layers },
          { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
          { id: 'reviews', label: `Reviews (${reviews.length})`, icon: MessageSquare },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
              tab === t.id
                ? 'bg-[#101827] text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-[#FF6B2C]'
            }`}
          >
            <t.icon className="h-4 w-4" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* TAB: OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {kpis.map((k) => (
              <div key={k.label} className="rounded-2xl bg-white p-6 border border-slate-200/80 shadow-card flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{k.label}</p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#101827] mt-1">{k.value}</p>
                </div>
                <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${k.color}`}>
                  <k.icon className="h-6 w-6" />
                </div>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            {/* Sales Analytics Bar Chart */}
            <div className="lg:col-span-6 rounded-3xl bg-white p-6 border border-slate-200/80 shadow-card">
              <h2 className="text-base font-extrabold text-[#101827] mb-4">Revenue by Sports Category</h2>
              {categoryBreakdown.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">No sales recorded yet. Place an order to populate analytics.</p>
              ) : (
                <div className="space-y-4">
                  {categoryBreakdown.map((item) => (
                    <div key={item._id || 'Other'}>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span className="text-[#101827]">{item._id || 'Sports Gear'}</span>
                        <span className="text-[#FF6B2C]">{formatINR(item.revenue)} ({item.units} units)</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-[#FF6B2C] rounded-full"
                          style={{ width: `${Math.max(8, (item.revenue / maxCatRev) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Orders */}
            <div className="lg:col-span-6 rounded-3xl bg-white p-6 border border-slate-200/80 shadow-card">
              <h2 className="text-base font-extrabold text-[#101827] mb-4">Recent Orders</h2>
              {(stats?.recentOrders || []).length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">No recent orders.</p>
              ) : (
                <div className="space-y-3">
                  {stats.recentOrders.map((ord) => (
                    <div key={ord._id} className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm">
                      <div>
                        <p className="font-bold text-[#101827]">{ord.user?.name || 'Customer'}</p>
                        <p className="text-xs text-slate-400">{formatDate(ord.createdAt)} • {ord.items?.length || 0} items</p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-[#101827]">{formatINR(ord.totalAmount)}</p>
                        <span className={`inline-block mt-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full border ${ORDER_STATUS_STYLES[ord.status]}`}>
                          {ord.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: PRODUCTS & INVENTORY */}
      {tab === 'products' && (
        <div className="rounded-3xl bg-white border border-slate-200/80 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F6F8] text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Stock Control</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((prod) => (
                  <tr key={prod._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-bold text-[#101827]">{prod.name}</p>
                      <p className="text-xs text-slate-500">{prod.brand}</p>
                    </td>
                    <td className="px-5 py-4 text-xs font-semibold text-slate-600">
                      {typeof prod.category === 'string' ? prod.category : prod.category?.name}
                    </td>
                    <td className="px-5 py-4 font-bold text-[#101827]">
                      {formatINR(prod.discountPrice || prod.price)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleQuickStock(prod, -1)}
                          className="h-7 w-7 rounded-lg bg-slate-100 font-bold hover:bg-slate-200"
                        >
                          -
                        </button>
                        <span className={`font-bold w-8 text-center ${prod.stock <= 5 ? 'text-rose-600' : 'text-[#101827]'}`}>
                          {prod.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuickStock(prod, 1)}
                          className="h-7 w-7 rounded-lg bg-slate-100 font-bold hover:bg-slate-200"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditProductModal(prod)}
                        className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#101827]"
                        title="Edit"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(prod._id)}
                        className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: ORDERS */}
      {tab === 'orders' && (
        <div className="rounded-3xl bg-white border border-slate-200/80 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F6F8] text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Order ID</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4">Payment</th>
                  <th className="px-5 py-4">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((ord) => (
                  <tr key={ord._id}>
                    <td className="px-5 py-4 font-mono text-xs">{ord._id.slice(-8)}</td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-[#101827]">{ord.user?.name || ord.shippingAddress?.fullName}</p>
                      <p className="text-xs text-slate-500">{formatDate(ord.createdAt)}</p>
                    </td>
                    <td className="px-5 py-4 font-extrabold text-[#101827]">{formatINR(ord.totalAmount)}</td>
                    <td className="px-5 py-4 text-xs text-slate-600">{ord.paymentMethod}</td>
                    <td className="px-5 py-4">
                      <select
                        value={ord.status}
                        onChange={(e) => handleUpdateOrderStatus(ord._id, e.target.value)}
                        className="rounded-xl border border-slate-200 bg-[#F5F6F8] px-3 py-1.5 text-xs font-bold text-[#101827]"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: CATEGORIES */}
      {tab === 'categories' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateCategory} className="lg:col-span-4 rounded-3xl bg-white p-6 border border-slate-200/80 shadow-card space-y-4 h-fit">
            <h2 className="text-base font-extrabold text-[#101827]">Create Category</h2>
            <input
              type="text"
              required
              placeholder="Category Name"
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Description"
              value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Subcategories (comma-separated)"
              value={catForm.subcategories}
              onChange={(e) => setCatForm({ ...catForm, subcategories: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <button type="submit" className="w-full rounded-xl bg-[#101827] py-2.5 text-sm font-bold text-white hover:bg-[#FF6B2C]">
              Add Category
            </button>
          </form>

          <div className="lg:col-span-8 grid sm:grid-cols-2 gap-4">
            {categories.map((cat) => (
              <div key={cat._id} className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm flex justify-between items-start gap-3">
                <div>
                  <h3 className="font-bold text-[#101827]">{cat.name}</h3>
                  <p className="text-xs text-slate-500 mt-1">{(cat.subcategories || []).join(', ') || cat.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat._id)}
                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: CUSTOMERS */}
      {tab === 'customers' && (
        <div className="rounded-3xl bg-white border border-slate-200/80 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F6F8] text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Name</th>
                  <th className="px-5 py-4">Email</th>
                  <th className="px-5 py-4">Role</th>
                  <th className="px-5 py-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c) => (
                  <tr key={c._id}>
                    <td className="px-5 py-4 font-bold text-[#101827]">{c.name}</td>
                    <td className="px-5 py-4 text-slate-600">{c.email}</td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold uppercase">{c.role}</span>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">{formatDate(c.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: REVIEWS */}
      {tab === 'reviews' && (
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 border border-slate-200">
              No product reviews submitted yet.
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev._id} className="rounded-2xl bg-white p-5 border border-slate-200/80 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-[#101827]">
                    {rev.name} <span className="text-xs font-normal text-slate-400">on {rev.product?.name || 'Product'}</span>
                  </p>
                  <p className="text-xs font-bold text-amber-500 mt-0.5">Rating: {rev.rating} / 5</p>
                  <p className="text-sm text-slate-600 mt-1">{rev.comment}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteReview(rev._id)}
                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* PRODUCT ADD/EDIT MODAL */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-2xl font-extrabold uppercase text-[#101827]">
                {editingProductId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-2 rounded-xl hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Product Name</label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Brand</label>
                  <input
                    type="text"
                    required
                    value={productForm.brand}
                    onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Category</label>
                  <select
                    value={productForm.categoryName}
                    onChange={(e) => setProductForm({ ...productForm, categoryName: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  >
                    {SPORTS_CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Subcategory</label>
                  <input
                    type="text"
                    required
                    value={productForm.subcategory}
                    onChange={(e) => setProductForm({ ...productForm, subcategory: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Discount Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={productForm.discountPrice}
                    onChange={(e) => setProductForm({ ...productForm, discountPrice: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Stock Qty</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Image URL</label>
                <input
                  type="url"
                  required
                  value={productForm.image}
                  onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Sizes (comma-separated)</label>
                  <input
                    type="text"
                    value={productForm.sizes}
                    onChange={(e) => setProductForm({ ...productForm, sizes: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Colors (comma-separated)</label>
                  <input
                    type="text"
                    value={productForm.colors}
                    onChange={(e) => setProductForm({ ...productForm, colors: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-5 text-xs font-bold text-[#101827]">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.isTrending}
                    onChange={(e) => setProductForm({ ...productForm, isTrending: e.target.checked })}
                    className="accent-[#FF6B2C]"
                  />
                  Trending
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.isBestSeller}
                    onChange={(e) => setProductForm({ ...productForm, isBestSeller: e.target.checked })}
                    className="accent-[#FF6B2C]"
                  />
                  Best Seller
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.isNewArrival}
                    onChange={(e) => setProductForm({ ...productForm, isNewArrival: e.target.checked })}
                    className="accent-[#FF6B2C]"
                  />
                  New Arrival
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#FF6B2C] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#E85A1B] shadow-orangeGlow"
                >
                  {editingProductId ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
