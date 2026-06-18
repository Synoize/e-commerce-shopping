import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  MapPin,
  CreditCard,
  Package,
  Truck,
  RotateCcw,
  CheckCircle2,
  ShieldAlert
} from 'lucide-react';
import { apiCall } from '../utils/api.js';
import { toast } from 'sonner';
import ButtonLoader from '../components/ButtonLoader.jsx';

const OrderDetails = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState(false);
  const [showSimModal, setShowSimModal] = useState(false);

  // Cancellation countdown state
  const [secondsRemaining, setSecondsRemaining] = useState(0);

  // Shiprocket tracking state
  const [trackingData, setTrackingData] = useState(null);
  const [loadingTracking, setLoadingTracking] = useState(false);

  const fetchOrderDetails = async () => {
    setLoading(true);
    try {
      const data = await apiCall(`/orders/${id}`);
      setOrder(data);
      setSecondsRemaining(data.cancelSecondsRemaining || 0);

      if (data.shippingResult && data.shippingResult.shipmentId && data.orderStatus !== 'Cancelled') {
        fetchTrackingInfo();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  const fetchTrackingInfo = async () => {
    setLoadingTracking(true);
    try {
      const track = await apiCall(`/orders/${id}/track`);
      setTrackingData(track);
    } catch (err) {
      console.error('Failed to load tracking updates:', err);
    } finally {
      setLoadingTracking(false);
    }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [id]);

  useEffect(() => {
    if (secondsRemaining <= 0) return;

    const timer = setInterval(() => {
      setSecondsRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          fetchOrderDetails();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsRemaining]);

  const handleCancelOrder = async () => {
    const confirmCancel = window.confirm('Are you sure you want to cancel this order? Paid amounts will be refunded immediately.');
    if (!confirmCancel) return;

    setCancelling(true);
    try {
      const res = await apiCall(`/orders/${id}/cancel`, {
        method: 'POST'
      });
      toast.success(res.message);
      setOrder(res.order);
      setSecondsRemaining(0);
    } catch (err) {
      toast.error(err.message || 'Failed to cancel order');
    } finally {
      setCancelling(false);
    }
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayNow = async () => {
    if (!order || order.orderStatus !== 'Pending') return;
    
    const isSimulated = order.paymentResult?.orderId?.startsWith('order_sim_');
    
    if (isSimulated) {
      setShowSimModal(true);
      return;
    }

    setPaying(true);
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error('Failed to load Razorpay SDK. Check connection.');
        setPaying(false);
        return;
      }

      const options = {
        key: order.razorpayKeyId || 'rzp_test_simulatedkeyid',
        amount: (order.totalPrice - order.codAmountRemaining) * 100, // convert to paise
        currency: 'INR',
        name: 'Keep It',
        description: `Retry Payment for Order #${order._id.substring(18)}`,
        order_id: order.paymentResult.orderId,
        handler: async (response) => {
          setPaying(true);
          try {
            const verifyRes = await apiCall('/orders/verify', {
              method: 'POST',
              body: {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              }
            });

            if (verifyRes.success) {
              toast.success('Payment successful! Order processed.');
              fetchOrderDetails();
            } else {
              toast.error('Payment verification failed.');
            }
          } catch (verifyErr) {
            toast.error(verifyErr.message || 'Payment verification failed');
          } finally {
            setPaying(false);
          }
        },
        prefill: {
          name: order.user?.name,
          email: order.user?.email
        },
        theme: {
          color: '#6366f1'
        },
        modal: {
          ondismiss: () => {
             toast.warning('Payment cancelled by customer');
             setPaying(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.message || 'Failed to trigger payment modal');
      setPaying(false);
    }
  };

  const handleSimulatedPayment = async (status) => {
    if (!order || order.orderStatus !== 'Pending') return;
    setShowSimModal(false);
    if (status === 'fail') {
      toast.error('Simulated payment failed.');
      return;
    }

    setPaying(true);
    try {
      const verifyRes = await apiCall('/orders/verify', {
        method: 'POST',
        body: {
          razorpay_order_id: order.paymentResult.orderId,
          razorpay_payment_id: `pay_sim_${Math.random().toString(36).substring(2, 11)}`,
          razorpay_signature: 'sim_sig_dummy_signature_value'
        }
      });

      if (verifyRes.success) {
        toast.success('Simulated payment successful! Order processed.');
        fetchOrderDetails();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to verify simulated payment');
    } finally {
      setPaying(false);
    }
  };

  const formatTime = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <ButtonLoader/>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-12">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center max-w-md w-full shadow-sm">
          <h2 className="text-xl font-bold font-display text-slate-800">Order Not Found</h2>
          <p className="text-slate-500 text-xs mt-2 leading-relaxed">We couldn't retrieve the specified order details.</p>
          <Link to="/profile" className="w-full mt-6 py-2.5 bg-secondary hover:bg-secondary/95 text-white font-bold text-sm rounded-xl flex items-center justify-center shadow-sm">Go to Profile</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <Link to="/profile" className="flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 rounded-full text-xs font-bold text-slate-655 shadow-sm">
          <ArrowLeft size={14} /> Back to Profile
        </Link>

        <div className="flex flex-wrap items-center gap-4">
          <span className="text-xs text-slate-500">Order ID: <strong className="text-slate-800">#{order._id.substring(18)}</strong></span>
          <span className={`badge ${order.orderStatus === 'Cancelled' ? 'badge-danger' :
            order.orderStatus === 'Delivered' ? 'badge-success' : 'badge-info'
            }`}>
            {order.orderStatus}
          </span>
        </div>
      </div>

      {/* 1. Cancellation Countdown Banner */}
      {secondsRemaining > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="text-amber-550 animate-pulse-slow mt-1"><Clock size={24} /></span>
            <div>
              <h4 className="font-bold text-amber-600 text-sm">Order Cancellation Available</h4>
              <p className="text-slate-550 text-xs mt-1">You can cancel this order within the next 15 minutes of placing it.</p>
            </div>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
            <span className="font-display font-extrabold text-2xl text-amber-600">{formatTime(secondsRemaining)}</span>
            <button
              onClick={handleCancelOrder}
              className={`bg-red-500 hover:bg-red-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-colors shadow-sm ${cancelling ? 'opacity-40 cursor-not-allowed' : ''}`}
              disabled={cancelling}
            >
              {cancelling ? <div className="spinner"></div> : 'Cancel Order'}
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8 items-start">
        {/* Left Column: Items and Details */}
        <div className="space-y-6 md:sticky md:top-32">
          {/* Order Items card */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
            <h3 className="text-base font-bold font-display text-slate-800 mb-4 flex items-center gap-2">
              <Package size={16} className="text-secondary" /> Order Items
            </h3>

            <div className="divide-y divide-slate-100">
              {order.orderItems.map((item) => (
                <div key={item._id} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="w-12 h-12 object-cover bg-white border border-slate-100 rounded-lg" />
                    <div>
                      <p className="text-xs text-slate-800 font-semibold truncate max-w-[200px] sm:max-w-[300px]">{item.name}</p>
                      <p className="text-[10px] text-slate-550 mt-0.5">Qty: {item.quantity} × ₹{item.price.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                  <span className="font-display font-semibold text-xs text-slate-800">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Shiprocket Tracking Timeline */}
          {order.shippingResult && order.shippingResult.shipmentId && order.orderStatus !== 'Cancelled' && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
              <h3 className="text-base font-bold font-display text-slate-800 mb-4 flex items-center gap-2">
                <Truck size={16} className="text-secondary" /> Tracking Timeline
              </h3>

              {loadingTracking ? (
                <div className="flex justify-center py-6"><div className="spinner"></div></div>
              ) : trackingData ? (
                <div className="space-y-4">
                  <div className="bg-slate-55 border border-slate-200 rounded-xl p-3.5 flex flex-col sm:flex-row justify-between text-xs text-slate-500 gap-2">
                    <p>Courier Partner: <strong className="text-slate-800">{order.shippingResult.courierName}</strong></p>
                    <p>AWB Tracking ID: <strong className="text-slate-800">{order.shippingResult.trackingId}</strong></p>
                  </div>

                  {/* Vertical Progress Line */}
                  <div className="relative pl-6 space-y-5 border-l border-slate-150 ml-3 mt-4 text-left">
                    {trackingData.activity?.map((act, i) => (
                      <div key={i} className="relative">
                        <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-success flex items-center justify-center text-white border border-success">
                          <CheckCircle2 size={10} />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-800">{act.status}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">{act.location} — {new Date(act.date).toLocaleString()}</p>
                        </div>
                      </div>
                    ))}

                    <div className="relative text-left">
                      <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center"></div>
                      <div>
                        <p className="text-xs font-semibold text-slate-500">Estimated Delivery Time (ETD)</p>
                        <p className="text-[10px] text-slate-555 mt-0.5">{trackingData.etd}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">Tracking details are updating. Check back shortly.</p>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Pricing & Addresses */}
        <div className="space-y-6">
          {/* Order Summary Breakdown */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
            <h3 className="text-lg font-bold font-display text-slate-800 mb-4">Order Summary</h3>

            {/* Domino's Style Itemized List */}
            <div className="mb-5 bg-slate-50/80 border border-slate-200/60 rounded-2xl p-4 text-left">
              <div className="space-y-3 max-h-[160px] overflow-y-auto pr-1">
                {order.orderItems.map((item) => (
                  <div key={item._id || item.product} className="flex justify-between items-start text-xs gap-3">
                    <div className="min-w-0">
                      <p className="font-bold text-slate-800 truncate">{item.name}</p>
                      <p className="text-[10px] text-slate-450 mt-0.5">{item.quantity} x ₹{item.price.toLocaleString('en-IN')}</p>
                    </div>
                    <span className="font-bold text-slate-800 shrink-0">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between text-xs text-slate-555 mb-3 py-1">
              <span>Items Total</span>
              <span className="text-slate-800 font-bold">₹{order.itemsPrice.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-555 mb-3 py-1">
              <span>Shipping Fee</span>
              <span>
                {order.shippingPrice === 0 ? <span className="text-[#0C831F] font-bold">FREE</span> : <span className="text-slate-800 font-medium">₹{order.shippingPrice}</span>}
              </span>
            </div>
            <div className="flex justify-between text-xs text-slate-555 mb-3 py-1">
              <span>Tax (18% GST)</span>
              <span className="text-slate-800 font-medium">₹{order.taxPrice.toLocaleString('en-IN')}</span>
            </div>
            <hr className="border-slate-100 my-3" />
            <div className="flex justify-between items-center py-1">
              <span className="font-semibold text-slate-700 text-sm">Total Order Value</span>
              <span className="font-display font-extrabold text-lg text-slate-800">₹{order.totalPrice.toLocaleString('en-IN')}</span>
            </div>
            {order.paymentMethod === 'COD' ? (
              <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-3.5 mt-3 space-y-2 text-left">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Booking Fee Paid (Online):</span>
                  <span className="text-secondary font-bold">₹{(order.amountPaid || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Cash on Delivery (COD) Due:</span>
                  <span className="text-amber-600 font-extrabold">₹{(order.codAmountRemaining || 0).toLocaleString('en-IN')}</span>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-3.5 mt-3 text-left flex justify-between">
                <span className="text-slate-500 font-medium">Amount Paid Online:</span>
                <span className="text-secondary font-bold">₹{(order.amountPaid || 0).toLocaleString('en-IN')}</span>
              </div>
            )}
          </div>

          {/* Shipping Details */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
            <h3 className="text-base font-bold font-display text-slate-800 mb-3.5 flex items-center gap-2">
              <MapPin size={16} className="text-secondary" /> Shipping Address
            </h3>
            <div className="text-xs text-slate-550 space-y-0.5 leading-relaxed text-left">
              <p className="font-semibold text-slate-800">{order.user?.name}</p>
              <p>{order.shippingAddress?.street}</p>
              {order.shippingAddress?.landmark && <p><span className="font-semibold text-slate-600">Landmark:</span> {order.shippingAddress.landmark}</p>}
              <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.postalCode}</p>
              <p>{order.shippingAddress?.country}</p>
            </div>
          </div>

          {/* Payment & Refund Details */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
            <h3 className="text-base font-bold font-display text-slate-800 mb-3.5 flex items-center gap-2">
              <CreditCard size={16} className="text-secondary" /> Payment details
            </h3>

            <div className="text-xs space-y-2.5">
              <div className="flex justify-between py-0.5 text-left">
                <span className="text-slate-500">Gateway:</span>
                <span className="font-semibold text-slate-850">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between py-0.5 text-left">
                <span className="text-slate-500">Razorpay ID:</span>
                <span className="font-semibold text-slate-850 truncate max-w-[150px]">{order.paymentResult?.id || 'Pending'}</span>
              </div>
              <div className="flex justify-between py-0.5 text-left">
                <span className="text-slate-500">Paid at:</span>
                <span className="font-semibold text-slate-855">{order.paymentResult?.paidAt ? new Date(order.paymentResult.paidAt).toLocaleDateString() : 'N/A'}</span>
              </div>

              {order.refundStatus !== 'None' && (
                <div className="bg-amber-55 border border-amber-200 rounded-2xl p-4 mt-4 text-left shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-amber-600 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1"><RotateCcw size={12} /> Refund Details</span>
                    <span className="badge badge-warning">{order.refundStatus}</span>
                  </div>
                  {order.refundedAt && (
                    <p className="text-[10px] text-slate-550 mt-2">Refunded automatically on {new Date(order.refundedAt).toLocaleString()}</p>
                  )}
                </div>
              )}

              {order.orderStatus === 'Pending' && (
                <button
                  onClick={handlePayNow}
                  className="w-full mt-4 bg-secondary hover:bg-secondary/95 text-white font-bold rounded-xl py-3 text-xs shadow-sm transition-all duration-200 flex items-center justify-center gap-1.5"
                  disabled={paying}
                >
                  {paying ? <div className="spinner"></div> : 'Complete Payment / Pay Now'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* RAZORPAY SIMULATION POPUP MODAL */}
      {showSimModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[200]">
          <div className="bg-white border border-slate-200 rounded-3xl p-8 max-w-md w-full mx-4 text-center shadow-2xl animate-scale-up">
            <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 mx-auto mb-4 border border-amber-100">
              <ShieldAlert size={28} />
            </div>
            <h2 className="text-xl font-bold font-display text-slate-800">Razorpay Simulation Sandbox</h2>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              The application is running in **Simulation Mode** because no live API credentials were configured in your environment.
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl mt-4 p-4 text-left text-xs text-slate-650 space-y-1">
              <p><strong>Razorpay Order ID:</strong> {order?.paymentResult?.orderId}</p>
              <p><strong>Payment Method:</strong> {order?.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online Payment'}</p>
              <p><strong>Amount to Pay Online:</strong> ₹{(order?.totalPrice - order?.codAmountRemaining).toLocaleString('en-IN')}</p>
              {order?.paymentMethod === 'COD' && (
                <p><strong>Due at Delivery (COD):</strong> ₹{order?.codAmountRemaining.toLocaleString('en-IN')}</p>
              )}
            </div>
            <div className="flex flex-col gap-3 mt-6">
              <button
                onClick={() => handleSimulatedPayment('success')}
                className="w-full bg-[#0C831F] hover:bg-[#0a6d1a] text-white font-bold rounded-xl text-xs py-3 shadow-sm transition-colors"
              >
                Simulate Payment Success
              </button>
              <button
                onClick={() => handleSimulatedPayment('fail')}
                className="w-full bg-red-500 hover:bg-red-650 text-white font-bold rounded-xl text-xs py-3 shadow-sm transition-colors"
              >
                Simulate Payment Failure
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetails;
