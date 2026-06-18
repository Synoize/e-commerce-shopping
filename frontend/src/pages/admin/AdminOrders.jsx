import React, { useState, useEffect } from 'react';
import { ClipboardList, Calendar, DollarSign, RefreshCw, Truck, ArrowRight } from 'lucide-react';
import { apiCall } from '../../utils/api.js';
import { toast } from 'sonner';

const AdminOrders = () => {
  const [ordersList, setOrdersList] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await apiCall('/admin/orders');
      // Sort orders by newest first
      const sorted = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setOrdersList(sorted);
    } catch (err) {
      toast.error('Failed to load orders queue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const payload = { status: newStatus };
      if (newStatus === 'Shipped') {
        payload.trackingId = `AWB${Math.floor(100000000000 + Math.random() * 900000000000)}`;
        payload.courierName = 'Delhivery Express';
      }

      await apiCall(`/admin/orders/${orderId}/status`, {
        method: 'PUT',
        body: payload
      });

      toast.success(`Order status updated to ${newStatus}`);
      loadOrders();
    } catch (err) {
      toast.error(err.message || 'Failed to update order status');
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Cancelled':
        return 'bg-red-50 text-red-600 border-red-100';
      case 'Delivered':
        return 'bg-green-50 text-green-600 border-green-100';
      case 'Shipped':
        return 'bg-indigo-50 text-indigo-600 border-indigo-100';
      case 'Processing':
        return 'bg-amber-50 text-amber-600 border-amber-100';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Header controls */}
      <div className="flex items-center justify-between border-b border-slate-200/60 pb-5">
        <div>
          <h2 className="text-2xl font-black font-display text-slate-800 tracking-tight">Orders Fulfillment</h2>
          <p className="text-xs text-slate-500 mt-1">Monitor sales orders, edit shipping tracking, and advance statuses.</p>
        </div>
        <button 
          onClick={loadOrders}
          className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl shadow-sm transition-all"
        >
          <RefreshCw size={13} /> Refresh List
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="spinner"></div>
        </div>
      ) : ordersList.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-slate-200 rounded-3xl bg-white">
          <p className="text-xs text-slate-500 font-medium">No customer orders found in queue.</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-slate-100 text-slate-700">
              <thead className="bg-slate-50 text-slate-500 font-black uppercase tracking-wider text-[9px] border-b border-slate-100">
                <tr>
                  <th className="p-4">Order Details</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Products Purchased</th>
                  <th className="p-4 text-right">Total Price</th>
                  <th className="p-4 text-center">Fulfillment Status</th>
                  <th className="p-4 text-right">Update Progression</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ordersList.map(order => (
                  <tr key={order._id} className="hover:bg-slate-50/50">
                    <td className="p-4">
                      <div className="flex flex-col gap-1 text-left leading-none">
                        <span className="font-mono text-slate-400 font-bold">#{order._id.substring(18)}</span>
                        <span className="text-[10px] text-slate-400 font-medium mt-1.5 flex items-center gap-1">
                          <Calendar size={11} />
                          {new Date(order.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col text-left">
                        <span className="font-bold text-slate-800">{order.user?.name || 'Guest User'}</span>
                        <span className="text-[10px] text-slate-400 mt-0.5 truncate max-w-[150px]">{order.user?.email}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col text-left gap-1 max-w-[200px]">
                        {order.orderItems.map((item, idx) => (
                          <span key={idx} className="truncate text-slate-500 font-medium">
                            {item.name} <span className="text-slate-400">x{item.quantity}</span>
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-4 text-right font-bold text-slate-800">
                      ₹{order.totalPrice.toLocaleString('en-IN')}
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex flex-col items-center gap-1.5">
                        <span className={`inline-flex items-center text-[9px] font-black px-2.5 py-0.5 rounded-md border ${getStatusClass(order.orderStatus)}`}>
                          {order.orderStatus}
                        </span>
                        {order.trackingId && (
                          <span className="text-[9px] text-slate-400 font-mono tracking-tight flex items-center gap-0.5" title={`${order.courierName}`}>
                            <Truck size={10} /> {order.trackingId.substring(0, 10)}...
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end">
                        <select 
                          value={order.orderStatus}
                          onChange={(e) => handleUpdateStatus(order._id, e.target.value)}
                          className="bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-wide px-3 py-1.5 text-slate-700 outline-none focus:border-secondary shadow-sm"
                        >
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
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

export default AdminOrders;
