import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, KeyRound } from 'lucide-react';
import { apiCall } from '../utils/api.js';
import { toast } from 'sonner';
import ButtonLoader from '../components/ButtonLoader.jsx';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    setLoading(true);
    try {
      const res = await apiCall('/auth/forgot-password', {
        method: 'POST',
        body: { email }
      });
      toast.success(res.message);
      if (res.resetToken) {
        setResetToken(res.resetToken);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to send reset link');
    } finally {
      setLoading(false);
    }
  };

  return (
   <div className="flex items-center justify-center py-16 px-4 min-h-screen">
      <div className="w-full max-w-sm">
        <Link to="/login" className="absolute top-6 left-6 text-slate-500 hover:text-slate-800 flex items-center gap-1 text-xs font-semibold">
          <ArrowLeft size={13} /> Back to Log In
        </Link>
        
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold font-display text-slate-800">Reset Password</h1>
          <p className="text-slate-500 text-xs mt-2">Enter your email and we'll help you reset your credentials</p>
        </div>

        {!resetToken ? (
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

            <button 
              type="submit" 
              className={`group flex items-center justify-center gap-1.5 w-full bg-secondary/95 hover:bg-secondary text-white font-medium text-xs sm:text-sm py-3 sm:py-3.5 rounded-xl shadow-sm transition-colors  ${
                loading ? 'opacity-40 cursor-not-allowed' : 'hover:shadow-sm '
              }`}
              disabled={loading}
            >
              {loading ? <ButtonLoader/> : 'Generate Reset Token'}
            </button>
          </form>
        ) : (
          <div className="text-center">
            <div className="w-14 h-14 rounded-full bg-success/10 border border-success/10 flex items-center justify-center text-success mx-auto">
              <KeyRound size={24} />
            </div>
            <h3 className="text-sm font-bold text-slate-800 mt-4">Reset Token Generated</h3>
            <p className="text-slate-500 text-[10px] leading-relaxed mt-2">
              Since email servers are mock setups in dev, we generated the token directly:
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 mt-4 text-[10px] text-secondary break-all select-all font-mono">
              {resetToken}
            </div>
            
            <button 
              onClick={() => navigate(`/reset-password/${resetToken}`)}
              className="w-full bg-secondary hover:bg-secondary/95 text-white font-bold mt-6 rounded-xl py-3 text-xs shadow-sm transition-colors"
            >
              Go to Reset Password Form
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
