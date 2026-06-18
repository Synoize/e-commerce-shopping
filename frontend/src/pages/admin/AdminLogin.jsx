import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, ArrowLeft, Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore.js';
import { toast } from 'sonner';
import { ADMIN_SECRET_PATH } from '../../utils/adminConfig.js';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { user, login, logout, loading: authLoading } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // If already logged in as admin, redirect immediately to dashboard
  useEffect(() => {
    if (user && user.role === 'admin') {
      navigate(`/${ADMIN_SECRET_PATH}`);
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const loggedInUser = await login(email, password);
      
      if (loggedInUser.role !== 'admin') {
        // Clear session immediately since only admin is allowed here
        await logout();
        setError('Access denied: This login page is reserved for administrators.');
        toast.error('Access denied. Administrator privileges required.');
      } else {
        toast.success(`Welcome back, ${loggedInUser.name}!`);
        navigate(`/${ADMIN_SECRET_PATH}`);
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
      toast.error(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 text-slate-800">
      
      <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xl text-left relative animate-scale-up">
        {/* Header Title */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-[#0C831F]/10 flex items-center justify-center text-[#0C831F] mx-auto mb-4 border border-[#0C831F]/10">
            <Lock size={22} />
          </div>
          <h2 className="text-2xl font-black font-display text-slate-800">Admin Console</h2>
          <p className="text-xs text-slate-500 mt-1">Please log in to manage your e-commerce operations</p>
        </div>

        {/* Error Alert Box */}
        {error && (
          <div className="flex items-start gap-2.5 text-red-500 bg-red-50/50 border border-red-100 rounded-xl p-3.5 text-xs leading-relaxed mb-6">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-group mb-0">
            <label className="form-label text-xs text-slate-500 font-bold uppercase tracking-wider block mb-2">
              Email Address
            </label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-control text-xs font-semibold"
              placeholder="admin@bebin.com"
              disabled={submitting}
              autoFocus
            />
          </div>

          <div className="form-group mb-0">
            <label className="form-label text-xs text-slate-500 font-bold uppercase tracking-wider block mb-2">
              Password
            </label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-control text-xs font-bold pr-10"
                placeholder="••••••••"
                disabled={submitting}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-[#0C831F] hover:bg-[#0a6618] text-white font-bold rounded-xl py-3 text-xs shadow-sm mt-6 transition-colors flex items-center justify-center gap-2"
            disabled={submitting}
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              'Access Console'
            )}
          </button>
        </form>

        <hr className="border-slate-100 my-6" />

        {/* Back link */}
        <Link 
          to="/" 
          className="flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-slate-700 font-semibold transition-colors w-full"
        >
          <ArrowLeft size={13} />
          <span>Back to customer storefront</span>
        </Link>
      </div>

    </div>
  );
};

export default AdminLogin;
