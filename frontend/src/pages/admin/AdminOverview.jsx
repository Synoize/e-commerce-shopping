import React, { useState, useEffect } from 'react';
import { TrendingUp, ShoppingCart, Users, Package, AlertTriangle, ArrowUpRight } from 'lucide-react';
import { apiCall } from '../../utils/api.js';
import { toast } from 'sonner';

const AdminOverview = () => {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    setLoading(true);
    try {
      const data = await apiCall('/admin/stats');
      setStats(data);
    } catch (err) {
      toast.error('Failed to load store statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="spinner"></div>
      </div>
    );
  }

  const metrics = [
    {
      title: 'Total Revenue',
      value: `₹${(stats.metrics?.totalRevenue || 0).toLocaleString('en-IN')}`,
      description: 'Accumulated gross sales',
      icon: <TrendingUp size={16} className="text-[#0C831F]" />,
      bg: 'bg-white',
    },
    {
      title: 'Orders Handled',
      value: stats.metrics?.totalOrders || 0,
      description: 'Completed customer checkouts',
      icon: <ShoppingCart size={16} className="text-blue-500" />,
      bg: 'bg-white',
    },
    {
      title: 'Active Users',
      value: stats.metrics?.totalUsers || 0,
      description: 'Registered user database',
      icon: <Users size={16} className="text-purple-500" />,
      bg: 'bg-white',
    },
    {
      title: 'Products Active',
      value: stats.metrics?.totalProducts || 0,
      description: 'Active catalog inventory sizes',
      icon: <Package size={16} className="text-amber-500" />,
      bg: 'bg-white',
    },
  ];

  return (
    <div className="space-y-8 text-left">
      <div>
        <h2 className="text-2xl font-black font-display text-slate-800 tracking-tight">Overview</h2>
        <p className="text-xs text-slate-500 mt-1">Real-time analytical snapshot of your store's operations.</p>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {metrics.map((m, idx) => (
          <div key={idx} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{m.title}</span>
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">{m.icon}</div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-black font-display text-slate-800">{m.value}</h3>
              <p className="text-[10px] text-slate-400 font-medium mt-1">{m.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.3fr] gap-8">
        
        {/* Low Stock Alerts */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <AlertTriangle size={16} className="text-amber-500" />
              <span>Low Stock Alerts</span>
            </h3>
            <span className="text-[10px] bg-amber-50 border border-amber-100 text-amber-600 font-bold px-2.5 py-0.5 rounded-full">
              Threshold &lt; 5
            </span>
          </div>

          {!stats.lowStockProducts || stats.lowStockProducts.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
              <p className="text-xs text-slate-500 font-medium">All products are healthy and well stocked.</p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200/60 rounded-xl">
              <table className="w-full text-left text-xs divide-y divide-slate-100 text-slate-700">
                <thead className="bg-slate-50 text-slate-500 font-black uppercase tracking-wider text-[9px]">
                  <tr>
                    <th className="p-3">Product Name</th>
                    <th className="p-3 text-right">Remaining</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.lowStockProducts.map(p => (
                    <tr key={p._id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-semibold text-slate-800 max-w-[200px] truncate">{p.name}</td>
                      <td className="p-3 text-right">
                        <span className="inline-flex items-center bg-red-50 text-red-600 border border-red-100 text-[10px] font-black px-2 py-0.5 rounded-md">
                          {p.stock} units
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Sales Activity */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-slate-800">Recent Sales Activity</h3>
            <span className="text-[10px] text-slate-400 font-medium">Latest transactions</span>
          </div>

          {!stats.recentOrders || stats.recentOrders.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
              <p className="text-xs text-slate-500 font-medium">No order transactions found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200/60 rounded-xl">
              <table className="w-full text-left text-xs divide-y divide-slate-100 text-slate-700">
                <thead className="bg-slate-50 text-slate-500 font-black uppercase tracking-wider text-[9px]">
                  <tr>
                    <th className="p-3">Order ID</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3 text-right">Total Paid</th>
                    <th className="p-3 text-right">Fulfillment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentOrders.map(order => (
                    <tr key={order._id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-mono text-slate-400">#{order._id.substring(18)}</td>
                      <td className="p-3 font-semibold text-slate-750">{order.user?.name || 'Guest User'}</td>
                      <td className="p-3 text-right text-slate-800 font-bold">₹{order.totalPrice.toLocaleString('en-IN')}</td>
                      <td className="p-3 text-right">
                        <span className={`inline-flex items-center text-[9px] font-black px-2 py-0.5 rounded-md border ${
                          order.orderStatus === 'Cancelled' ? 'bg-red-50 text-red-600 border-red-100' :
                          order.orderStatus === 'Delivered' ? 'bg-green-50 text-green-600 border-green-100' :
                          'bg-blue-50 text-blue-600 border-blue-100'
                        }`}>
                          {order.orderStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default AdminOverview;
