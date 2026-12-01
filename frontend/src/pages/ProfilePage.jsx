import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, MapPin, Package, Save, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ProfilePage() {
  const { user, updateProfile, isAdmin } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    postalCode: user?.address?.postalCode || '',
    favoriteSports: (user?.preferences?.favoriteSports || []).join(', '),
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: {
          street: form.street.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          postalCode: form.postalCode.trim(),
        },
        preferences: {
          favoriteSports: form.favoriteSports
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        },
      });
      showToast('Profile updated successfully!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B2C]">Athlete Account</span>
          <h1 className="font-display text-4xl font-extrabold uppercase text-[#101827] mt-1">My Profile</h1>
        </div>
        <div className="flex gap-3">
          <Link
            to="/orders"
            className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-4 py-2.5 text-sm font-bold text-[#101827] hover:border-[#FF6B2C]"
          >
            <Package className="h-4 w-4 text-[#FF6B2C]" />
            My Orders
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 rounded-xl bg-[#101827] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#FF6B2C]"
            >
              Admin Panel
            </Link>
          )}
        </div>
      </div>

      <div className="rounded-3xl bg-white p-6 sm:p-10 border border-slate-200/80 shadow-card">
        <div className="flex items-center gap-4 pb-6 mb-6 border-b border-slate-100">
          <div className="h-16 w-16 rounded-2xl bg-[#101827] text-white text-2xl font-extrabold flex items-center justify-center">
            {(user?.name || 'A')[0]}
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-[#101827]">{user?.name}</h2>
            <p className="text-sm text-slate-500">{user?.email}</p>
            <span className="inline-block mt-1 rounded-full bg-[#FFF0E9] text-[#FF6B2C] px-2.5 py-0.5 text-[11px] font-bold uppercase">
              {user?.role}
            </span>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-[#FF6B2C]" /> Full Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#FF6B2C]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">Phone Number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#FF6B2C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5 flex items-center gap-1.5">
              <Award className="h-3.5 w-3.5 text-[#FF6B2C]" /> Favorite Sports (Used by AI Recommendations)
            </label>
            <input
              type="text"
              value={form.favoriteSports}
              onChange={(e) => setForm({ ...form, favoriteSports: e.target.value })}
              placeholder="e.g. Cricket, Badminton, Running"
              className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#FF6B2C]"
            />
          </div>

          <div className="pt-2">
            <h3 className="text-sm font-extrabold uppercase text-[#101827] mb-3 flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#FF6B2C]" /> Default Delivery Address
            </h3>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Street Address"
                value={form.street}
                onChange={(e) => setForm({ ...form, street: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#FF6B2C]"
              />
              <div className="grid sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  placeholder="City"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#FF6B2C]"
                />
                <input
                  type="text"
                  placeholder="State"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#FF6B2C]"
                />
                <input
                  type="text"
                  placeholder="PIN Code"
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#FF6B2C]"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-7 py-3 text-sm font-bold text-white hover:bg-[#E85A1B] transition-all shadow-orangeGlow disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving Changes...' : 'Save Profile'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
