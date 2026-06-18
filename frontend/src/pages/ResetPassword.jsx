import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Lock, CheckCircle, Eye, EyeOff } from 'lucide-react';
import { apiCall } from '../utils/api.js';
import { toast } from 'sonner';
import ButtonLoader from '../components/ButtonLoader.jsx';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password || !confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await apiCall(`/auth/reset-password/${token}`, {
        method: 'POST',
        body: { password }
      });
      toast.success('Password updated successfully!');
      setSuccess(true);
    } catch (err) {
      toast.error(err.message || 'Failed to reset password. Token may be invalid or expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center py-16 px-4 min-h-[85vh]">
      <div className="bg-white border border-slate-200 rounded-3xl p-8 w-full max-w-md shadow-xl">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold font-display text-slate-800">New Password</h1>
          <p className="text-slate-500 text-xs mt-2">Enter your new secure password credentials</p>
        </div>

        {!success ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="form-group mb-0">
              <label className="form-label text-xs text-slate-600">New Password</label>
              <div className="relative flex items-center bg-white border border-slate-200 rounded-xl px-4 py-2.5 focus-within:border-secondary/50 transition-colors">
                <span className="text-slate-400 mr-3"><Lock size={16} /></span>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Min 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="form-group mb-0">
              <label className="form-label text-xs text-slate-600">Confirm New Password</label>
              <div className="relative flex items-center bg-white border border-slate-200 rounded-xl px-4 py-2.5 focus-within:border-secondary/50 transition-colors">
                <span className="text-slate-400 mr-3"><Lock size={16} /></span>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              className={`w-full bg-[#0C831F] hover:bg-[#0a6d1a] text-white font-bold text-xs py-3.5 rounded-xl shadow-sm mt-4 flex items-center justify-center transition-colors ${
                loading ? 'opacity-40 cursor-not-allowed' : 'hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200'
              }`}
              disabled={loading}
            >
              {loading ? <ButtonLoader/> : 'Update Password'}
            </button>
          </form>
        ) : (
          <div className="text-center">
            <div className="w-14 h-14 rounded-full bg-success/10 border border-success/10 flex items-center justify-center text-success mx-auto">
              <CheckCircle size={24} />
            </div>
            <h3 className="text-sm font-bold text-slate-800 mt-4">Password Updated</h3>
            <p className="text-slate-500 text-xs leading-relaxed mt-2 text-center">
              Your password has been changed successfully. You can now log in using your new credentials.
            </p>
            <Link to="/login" className="w-full bg-[#0C831F] hover:bg-[#0a6d1a] text-white font-bold mt-6 rounded-xl py-3 text-xs shadow-sm transition-colors flex items-center justify-center">
              Go to Log In
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
