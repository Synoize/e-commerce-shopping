import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { toast } from 'sonner';
import ButtonLoader from '../components/ButtonLoader.jsx';

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, login, loading } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const redirect = searchParams.get('redirect') || '';

  useEffect(() => {
    if (user) {
      navigate(redirect ? `/${redirect}` : '/profile');
    }
  }, [user, navigate, redirect]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      await login(email, password);
      toast.success('Logged in successfully!');
      navigate(redirect ? `/${redirect}` : '/profile');
    } catch (err) {
      toast.error(err.message || 'Login failed. Invalid email or password.');
    }
  };

  return (
    <div className="flex items-center justify-center py-16 px-4 min-h-screen">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold font-display text-slate-800">Welcome Back</h1>
          <p className="text-slate-500 text-xs mt-2">Sign in to your premium account</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="form-group">
            <label className="form-label text-xs text-slate-600">Email Address</label>
            <div className="relative flex items-center bg-white border border-slate-200 rounded-xl px-4 py-2.5 sm:py-3 focus-within:border-secondary/50 transition-colors mt-1">
              <span className="text-slate-400 mr-3"><Mail size={16} /></span>
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <div className="flex justify-between items-center">
              <label className="form-label text-xs text-slate-600">Password</label>
              <Link to="/forgot-password" className="text-xs text-secondary hover:underline font-bold">Forgot Password?</Link>
            </div>
            <div className="relative flex items-center bg-white border border-slate-200 rounded-xl px-4 py-2.5 sm:py-3 focus-within:border-secondary/50 transition-colors mt-2">
              <span className="text-slate-400 mr-3"><Lock size={16} /></span>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 text-slate-400 hover:text-slate-650 transition-colors focus:outline-none"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            className={`group flex items-center justify-center gap-1.5 w-full bg-secondary/95 hover:bg-secondary text-white font-medium text-xs sm:text-sm py-3 sm:py-3.5 rounded-xl shadow-sm transition-colors ${
              loading ? 'opacity-40 cursor-not-allowed' : 'hover:shadow-sm '
            }`}
            disabled={loading}
          >
            {loading ? <ButtonLoader/> : (
              <>
                <span>Sign In</span> <ArrowRight size={16} className='group-hover:translate-x-0.5 transition-all duration-200'/>
              </>
            )}
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-slate-500 text-xs">
            Don't have an account? <Link to={`/register${redirect ? `?redirect=${redirect}` : ''}`} className="text-secondary font-bold hover:underline">Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
