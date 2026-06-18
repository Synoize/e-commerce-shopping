import React, { useState, useEffect } from 'react';
import { Users, ShieldAlert, ShieldCheck, RefreshCw, UserCheck } from 'lucide-react';
import { apiCall } from '../../utils/api.js';
import { toast } from 'sonner';

const AdminUsers = () => {
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await apiCall('/admin/users');
      setUsersList(data);
    } catch (err) {
      toast.error('Failed to load user list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggleRole = async (userId) => {
    try {
      const res = await apiCall(`/admin/users/${userId}/role`, {
        method: 'PUT'
      });
      toast.success(res.message);
      loadUsers();
    } catch (err) {
      toast.error(err.message || 'Failed to toggle user role');
    }
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Header controls */}
      <div className="flex items-center justify-between border-b border-slate-200/60 pb-5">
        <div>
          <h2 className="text-2xl font-black font-display text-slate-800 tracking-tight">User Directory</h2>
          <p className="text-xs text-slate-500 mt-1">Review customer directories and grant administrative privileges.</p>
        </div>
        <button 
          onClick={loadUsers}
          className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl shadow-sm transition-all"
        >
          <RefreshCw size={13} /> Refresh List
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="spinner"></div>
        </div>
      ) : usersList.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-slate-200 rounded-3xl bg-white">
          <p className="text-xs text-slate-500 font-medium">No registered users found.</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-slate-100 text-slate-700">
              <thead className="bg-slate-50 text-slate-500 font-black uppercase tracking-wider text-[9px] border-b border-slate-100">
                <tr>
                  <th className="p-4">User Details</th>
                  <th className="p-4">Email Address</th>
                  <th className="p-4 text-center">Security Access</th>
                  <th className="p-4 text-right">Administrative Privilege Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usersList.map(u => (
                  <tr key={u._id} className="hover:bg-slate-50/50">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-200 text-slate-600 flex items-center justify-center font-bold">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-slate-800">{u.name}</span>
                      </div>
                    </td>
                    <td className="p-4 font-semibold text-slate-500">
                      {u.email}
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center gap-1 text-[9px] font-black px-2.5 py-0.5 rounded-md border ${
                        u.role === 'admin' 
                          ? 'bg-secondary/5 text-[#0C831F] border-[#0C831F]/20' 
                          : 'bg-slate-50 text-slate-500 border-slate-150'
                      }`}>
                        {u.role === 'admin' ? (
                          <>
                            <ShieldCheck size={11} /> Administrator
                          </>
                        ) : (
                          <>
                            <UserCheck size={11} /> Customer
                          </>
                        )}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => handleToggleRole(u._id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 border rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-sm ${
                          u.role === 'admin' 
                            ? 'bg-red-50 hover:bg-red-100/50 border-red-100 text-red-600' 
                            : 'bg-white hover:bg-slate-50 border-slate-200 text-[#0C831F]'
                        }`}
                        title={u.role === 'admin' ? 'Revoke Admin Access' : 'Grant Admin Access'}
                      >
                        {u.role === 'admin' ? (
                          <>
                            <ShieldAlert size={12} /> Revoke Admin
                          </>
                        ) : (
                          <>
                            <ShieldCheck size={12} /> Make Admin
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminUsers;
