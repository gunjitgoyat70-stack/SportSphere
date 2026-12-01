import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BrandLogo from '../components/common/BrandLogo';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login({ email: email.trim(), password });
      showToast(`Welcome back, ${user.name}!`);
      if (user.role === 'admin' && redirectTo === '/') {
        navigate('/admin', { replace: true });
      } else {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 bg-[#F5F6F8]">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 sm:p-10 shadow-cardHover border border-slate-200/80">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-4">
            <BrandLogo />
          </Link>
          <h1 className="font-display text-3xl font-extrabold uppercase text-[#101827]">Welcome Back</h1>
          <p className="text-sm text-slate-500 mt-1">Sign in to access your cart, orders, and AI gear picks</p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="athlete@example.com"
                className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] pl-10 pr-4 py-3 text-sm focus:outline-none focus:bg-white focus:border-[#FF6B2C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] pl-10 pr-4 py-3 text-sm focus:outline-none focus:bg-white focus:border-[#FF6B2C]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] py-3.5 text-sm font-bold text-white hover:bg-[#E85A1B] transition-all shadow-orangeGlow disabled:opacity-60"
          >
            <span>{loading ? 'Signing In...' : 'Sign In'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 rounded-2xl bg-[#F5F6F8] border border-slate-200 p-4 text-xs text-slate-600 space-y-1">
          <p className="font-bold text-[#101827] flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#FF6B2C]" />
            Seeded Demo Accounts (via Seed Script)
          </p>
          <p>Customer: <code className="font-mono text-[#101827]">customer@sportssphere.in</code> / <code className="font-mono text-[#101827]">Customer@123</code></p>
          <p>Admin: <code className="font-mono text-[#101827]">admin@sportssphere.in</code> / <code className="font-mono text-[#101827]">Admin@12345</code></p>
        </div>

        <p className="text-center text-sm text-slate-600 mt-6">
          New to SportSphere?{' '}
          <Link to="/register" className="font-bold text-[#FF6B2C] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
