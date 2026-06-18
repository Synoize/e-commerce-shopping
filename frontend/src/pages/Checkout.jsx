import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, CreditCard, ShoppingBag, Plus, Check, ArrowLeft, ShieldAlert } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { useCartStore } from '../store/useCartStore.js';
import { apiCall } from '../utils/api.js';
import SEO from '../components/SEO.jsx';
import { toast } from 'sonner';
import ButtonLoader from '../components/ButtonLoader.jsx';

const Checkout = () => {
  const navigate = useNavigate();
  const { user, addresses, addAddress } = useAuthStore();
  const { cartItems, clearCart, calculateTotals } = useCartStore();

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const [activeStep, setActiveStep] = useState(1); // Steps: 1 (Address), 2 (Payment), 3 (Review)
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Razorpay');
  const [placingOrder, setPlacingOrder] = useState(false);

  // Add Address Form States
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('India');
  const [isDefault, setIsDefault] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [fetchingLocation, setFetchingLocation] = useState(false);
  const [landmark, setLandmark] = useState('');
  const [localities, setLocalities] = useState([]);

  // Simulation Modal States
  const [showSimModal, setShowSimModal] = useState(false);
  const [simOrderId, setSimOrderId] = useState('');
  const [simDbOrderId, setSimDbOrderId] = useState('');

  const { itemsPrice, shippingPrice, taxPrice, totalPrice } = calculateTotals();

  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/cart');
    }
    // Pre-select default address if available
    const defaultAddr = addresses.find(a => a.isDefault);
    if (defaultAddr) {
      setSelectedAddressId(defaultAddr._id);
    } else if (addresses.length > 0) {
      setSelectedAddressId(addresses[0]._id);
    }
  }, [addresses, cartItems]);

  useEffect(() => {
    const fetchAddressFromPincode = async () => {
      if (!postalCode || postalCode.length !== 6 || isNaN(postalCode)) {
        setLocalities([]);
        return;
      }
      setFetchingLocation(true);
      try {
        const res = await fetch(`https://api.postalpincode.in/pincode/${postalCode}`);
        if (!res.ok) throw new Error('Failed to resolve pincode');
        const data = await res.json();
        if (data && data[0] && data[0].Status === 'Success') {
          const list = data[0].PostOffice || [];
          setLocalities(list);
          const postOffice = list[0];
          if (postOffice) {
            setCity(postOffice.District || postOffice.Division || '');
            setState(postOffice.State || '');
            toast.success(`Location resolved. Found ${list.length} area(s).`);
          }
        } else {
          setLocalities([]);
          toast.error(data[0]?.Message || 'Pincode not found.');
        }
      } catch (err) {
        console.error('Pincode fetch error:', err);
        setLocalities([]);
      } finally {
        setFetchingLocation(false);
      }
    };

    fetchAddressFromPincode();
  }, [postalCode]);

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (!street || !city || !state || !postalCode) {
      toast.error('Please fill in all address fields');
      return;
    }
    setSavingAddress(true);
    try {
      const updated = await addAddress({ street, landmark, city, state, postalCode, country, isDefault });
      toast.success('Address saved successfully');
      setShowAddressForm(false);
      setStreet('');
      setLandmark('');
      setCity('');
      setState('');
      setPostalCode('');
      setIsDefault(false);
      setLocalities([]);
    } catch (err) {
      toast.error(err.message || 'Failed to save address');
    } finally {
      setSavingAddress(false);
    }
  };

  const getSelectedAddress = () => {
    return addresses.find(a => a._id === selectedAddressId);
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

  const handlePlaceOrder = async () => {
    const shippingAddress = getSelectedAddress();
    if (!shippingAddress) {
      toast.error('Please select a shipping address');
      return;
    }

    setPlacingOrder(true);
    try {
      const res = await apiCall('/orders', {
        method: 'POST',
        body: {
          orderItems: cartItems,
          shippingAddress: {
            street: shippingAddress.street,
            city: shippingAddress.city,
            state: shippingAddress.state,
            postalCode: shippingAddress.postalCode,
            country: shippingAddress.country
          }
        }
      });

      const { order, razorpayOrder } = res;

      if (razorpayOrder.isSimulated) {
        setSimOrderId(razorpayOrder.id);
        setSimDbOrderId(order._id);
        setShowSimModal(true);
        setPlacingOrder(false);
        return;
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error('Failed to load Razorpay SDK. Check connection.');
        setPlacingOrder(false);
        return;
      }

      const options = {
        key: razorpayOrder.key || 'rzp_test_simulatedkeyid',
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'AirBebin Tech Store',
        description: `Payment for Order #${order._id.substring(18)}`,
        order_id: razorpayOrder.id,
        handler: async (response) => {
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
              clearCart();
              toast.success('Payment successful! Order processed.');
              navigate(`/profile`);
            } else {
              toast.error('Payment verification failed.');
            }
          } catch (verifyErr) {
            toast.error(verifyErr.message || 'Payment verification failed');
          }
        },
        prefill: {
          name: user.name,
          email: user.email
        },
        theme: {
          color: '#6366f1'
        },
        modal: {
          ondismiss: () => {
            toast.warning('Payment cancelled by customer');
            setPlacingOrder(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.message || 'Failed to place order');
      setPlacingOrder(false);
    }
  };

  const handleSimulatedPayment = async (status) => {
    setShowSimModal(false);
    setPlacingOrder(true);

    if (status === 'fail') {
      toast.error('Simulated payment failed.');
      setPlacingOrder(false);
      return;
    }

    try {
      const verifyRes = await apiCall('/orders/verify', {
        method: 'POST',
        body: {
          razorpay_order_id: simOrderId,
          razorpay_payment_id: `pay_sim_${Math.random().toString(36).substring(2, 11)}`,
          razorpay_signature: 'sim_sig_dummy_signature_value'
        }
      });

      if (verifyRes.success) {
        clearCart();
        toast.success('Simulated payment successful! Order processed.');
        navigate(`/profile`);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to verify simulated payment');
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-12">
      <SEO
        title="Secure Checkout"
        description="Provide your shipping address and complete your premium technology orders securely with local payment options."
        keywords="secure checkout, razorpay checkout, complete order"
      />

      {/* Visual Heading */}
      <div className="mb-6 text-left">
        <h1 className="text-lg sm:text-2xl font-semibold font-display text-slate-800 tracking-tight capitalize">
          Secure Checkout
        </h1>

        <span className="text-slate-400 text-xs font-bold">
          {cartItems.length} {cartItems.length === 1 ? 'Product' : 'Products'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-10 items-start">
        {/* Accordion Steps Column */}
        <div className="space-y-4">
          {/* STEP 1: Shipping Address */}
          <div className={`bg-white border border-slate-200 rounded-3xl p-6 transition-all shadow-sm ${activeStep === 1 ? 'border-secondary/30 shadow-md' : ''}`}>
            <div className="flex items-center justify-between cursor-pointer" onClick={() => setActiveStep(1)}>
              <span className="flex items-center text-sm sm:text-base font-bold font-display text-slate-800">
                <span className="w-6 h-6 rounded-full bg-secondary text-white text-xs font-bold flex items-center justify-center mr-3">1</span>
                <MapPin size={16} className="mr-2 text-secondary" /> Shipping Address
              </span>
              {activeStep !== 1 && selectedAddressId && (
                <span className="text-xs text-success font-semibold flex items-center gap-1"><Check size={14} /> Selected</span>
              )}
            </div>

            {activeStep === 1 && (
              <div className="mt-6 pt-6 border-t border-slate-100">
                {addresses.length === 0 ? (
                  <p className="text-xs text-slate-500 italic mb-4">No saved addresses found. Add your shipping details below.</p>
                ) : (
                  <div className="mb-6">
                    <label className="block text-xs font-medium text-slate-700 mb-2">
                      Select Shipping Address
                    </label>

                    <select
                      value={selectedAddressId}
                      onChange={(e) => setSelectedAddressId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs text-slate-700 outline-none focus:border-secondary"
                    >
                      <option value="">Choose an address</option>

                      {addresses.map((addr) => (
                        <option key={addr._id} value={addr._id}>
                          {addr.street}, {addr.city}, {addr.state} - {addr.postalCode}
                        </option>
                      ))}
                    </select>

                    {selectedAddressId && (
                      <div className="relative mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                        {(() => {
                          const selectedAddress = addresses.find(
                            (addr) => addr._id === selectedAddressId
                          );

                          return selectedAddress ? (
                            <>
                              <span className="absolute right-3 top-3 bg-slate-100 text-[10px] font-bold uppercase px-2 py-1 rounded text-slate-500">
                                {selectedAddress.isDefault ? "Default" : "Shipping"}
                              </span>

                              <p className="text-sm font-semibold text-slate-800">
                                {selectedAddress.street}
                              </p>

                              {selectedAddress.landmark && (
                                <p className="text-xs text-slate-500 mt-1">
                                  <span className="font-semibold">Landmark:</span>{" "}
                                  {selectedAddress.landmark}
                                </p>
                              )}

                              <p className="text-xs text-slate-500 mt-1">
                                {selectedAddress.city}, {selectedAddress.state} -{" "}
                                {selectedAddress.postalCode}, {selectedAddress.country}
                              </p>

                            </>
                          ) : null;
                        })()}
                      </div>
                    )}
                  </div>
                )}

                {!showAddressForm ? (
                  <button onClick={() => setShowAddressForm(true)} className="flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700 shadow-sm">
                    <Plus size={14} /> Add New Address
                  </button>
                ) : (
                  <form
                    onSubmit={handleSaveAddress}
                    className="mt-6"
                  >
                    <div className="mb-6">
                      <h4 className="text-lg font-bold text-slate-900">
                        Add New Address
                      </h4>
                      <p className="mt-1 text-xs text-slate-500">
                        Enter your delivery details below
                      </p>
                    </div>

                    {/* PIN Code & City */}
                    <div className="grid gap-3 sm:gap-4 grid-cols-2">
                      <div>
                        <label className="mb-2 flex items-center justify-between text-xs font-medium text-slate-600">
                          <span>PIN Code</span>

                          {fetchingLocation && (
                            <span className="text-secondary animate-pulse">
                              Resolving...
                            </span>
                          )}
                        </label>

                        <input
                          type="text"
                          maxLength={6}
                          value={postalCode}
                          onChange={(e) =>
                            setPostalCode(e.target.value.replace(/\D/g, ""))
                          }
                          placeholder="Enter PIN Code"
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs outline-none transition focus:border-secondary"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-medium text-slate-600">
                          City
                        </label>

                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs outline-none transition focus:border-secondary"
                        />
                      </div>
                    </div>

                    {/* Localities */}
                    {localities.length > 0 && (
                      <div className="mt-4">
                        <label className="mb-2 block text-xs font-medium text-slate-600">
                          Select Locality / Area
                        </label>

                        <select
                          onChange={(e) => {
                            if (e.target.value) setStreet(e.target.value);
                          }}
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs outline-none transition focus:border-secondary"
                        >
                          <option value="">Choose Locality</option>

                          {localities.map((loc, idx) => (
                            <option key={idx} value={loc.Name}>
                              {loc.Name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="mt-4 grid gap-3 sm:gap-4 grid-cols-1 md:grid-cols-2">
                      {/* Street Address */}
                      <div>
                        <label className="mb-2 block text-xs font-medium text-slate-600">
                          Street Address
                        </label>

                        <input
                          type="text"
                          value={street}
                          onChange={(e) => setStreet(e.target.value)}
                          placeholder="House No, Building, Street Name"
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs outline-none transition focus:border-secondary"
                        />
                      </div>

                      {/* Landmark */}
                      <div>
                        <label className="mb-2 block text-xs font-medium text-slate-600">
                          Landmark
                        </label>

                        <input
                          type="text"
                          value={landmark}
                          onChange={(e) => setLandmark(e.target.value)}
                          placeholder="Near Park, Temple, School, etc."
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs outline-none transition focus:border-secondary"
                        />
                      </div>
                    </div>

                    {/* Country & State */}
                    <div className="mt-4 grid gap-3 sm:gap-4 grid-cols-2">
                      <div>
                        <label className="mb-2 block text-xs font-medium text-slate-600">
                          State
                        </label>

                        <input
                          type="text"
                          value={state}
                          onChange={(e) => setState(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs outline-none transition focus:border-secondary"
                        />
                      </div>


                      <div>
                        <label className="mb-2 block text-xs font-medium text-slate-600">
                          Country
                        </label>

                        <input
                          type="text"
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs outline-none transition focus:border-secondary"
                        />
                      </div>
                    </div>

                    {/* Default Address */}
                    <label className="flex items-center gap-2 text-xs text-slate-500 cursor-pointer select-none my-4">
                      <input type="checkbox" checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} className="w-3.5 h-3.5 rounded text-secondary accent-secondary" />
                      <span>Set as Default Address</span>
                    </label>

                    {/* Buttons */}
                    <div className="mt-6 flex gap-3">
                      <button type="submit" className="flex items-center justify-center gap-1.5 px-5 py-2 bg-secondary hover:bg-secondary/95 text-white font-semibold text-xs rounded-xl shadow-sm" disabled={savingAddress}> {savingAddress ? <div className="spinner"></div> : 'Save Address'} </button>

                      <button type="button" onClick={() => { setShowAddressForm(false); setStreet(''); setLandmark(''); setCity(''); setState(''); setPostalCode(''); setLocalities([]); setIsDefault(false); }} className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 shadow-sm"> Cancel </button>
                    </div>
                  </form>
                )}

                {addresses.length > 0 && !showAddressForm && (
                  <button
                    onClick={() => setActiveStep(2)}
                    className="mt-6 rounded-xl text-xs font-bold py-3 px-6 bg-secondary hover:bg-secondary/95 text-white ml-auto block shadow-sm"
                  >
                    Proceed to Payment
                  </button>
                )}
              </div>
            )}
          </div>

          {/* STEP 2: Payment Options */}
          <div className={`bg-white border border-slate-200 rounded-3xl p-6 transition-all shadow-sm ${activeStep === 2 ? 'border-secondary/30 shadow-md' : ''}`}>
            <div className="flex items-center justify-between cursor-pointer" onClick={() => selectedAddressId && setActiveStep(2)}>
              <span className="flex items-center text-sm sm:text-base font-bold font-display text-slate-800">
                <span className="w-6 h-6 rounded-full bg-secondary text-white text-xs font-bold flex items-center justify-center mr-3">2</span>
                <CreditCard size={16} className="mr-2 text-secondary" /> Payment Method
              </span>
              {activeStep !== 2 && activeStep > 2 && (
                <span className="text-xs text-success font-semibold flex items-center gap-1"><Check size={14} /> Prepaid</span>
              )}
            </div>

            {activeStep === 2 && (
              <div className="mt-6 pt-6 border-t border-slate-100">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-5 h-5 rounded-full bg-secondary flex items-center justify-center text-white"><Check size={12} /></span>
                    <div>
                      <p className="font-bold text-sm text-slate-800">Continue to Checkout</p>
                      <p className="text-xs text-slate-500 mt-0.5">Credit Cards, Debit Cards, Netbanking, UPI</p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center mt-6">
                  <button onClick={() => setActiveStep(1)} className="flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-semibold shadow-sm">
                    <ArrowLeft size={14} /> Back
                  </button>
                  <button onClick={() => setActiveStep(3)} className="bg-secondary hover:bg-secondary/95 text-white font-bold rounded-xl text-xs py-3 px-6 shadow-sm">
                    Review Order
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* STEP 3: Review Order */}
          <div className={`bg-white border border-slate-200 rounded-3xl p-6 transition-all shadow-sm ${activeStep === 3 ? 'border-secondary/30 shadow-md' : ''}`}>
            <div className="flex items-center justify-between cursor-pointer" onClick={() => selectedAddressId && activeStep >= 3 && setActiveStep(3)}>
              <span className="flex items-center text-sm sm:text-base font-bold font-display text-slate-800">
                <span className="w-6 h-6 rounded-full bg-secondary text-white text-xs font-bold flex items-center justify-center mr-3">3</span>
                <ShoppingBag size={16} className="mr-2 text-secondary" /> Order Review
              </span>
            </div>

            {activeStep === 3 && (
              <div className="mt-6 pt-6 border-t border-slate-100">
                <div className="space-y-3 mb-6">
                  {cartItems.map((item) => (
                    <div key={item.product} className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-b-0 last:pb-0">
                      <div className="flex items-center gap-3">
                        <img src={item.image} alt={item.name} className="w-12 h-12 object-cover bg-white border border-slate-100 rounded-lg" />
                        <div>
                          <p className="text-xs text-slate-800 font-semibold truncate max-w-[200px] sm:max-w-[300px]">{item.name}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">Quantity: {item.quantity}</p>
                        </div>
                      </div>
                      <span className="font-display font-semibold text-xs text-slate-800">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-6">
                  <h4 className="font-bold text-xs text-slate-750">Delivery Address</h4>
                  {(() => {
                    const addr = getSelectedAddress();
                    return addr ? (
                      <div className="mt-2 text-xs text-slate-650 space-y-0.5 leading-relaxed text-left">
                        <p className="font-semibold text-slate-800">{user.name}</p>
                        <p>{addr.street}</p>
                        {addr.landmark && <p><span className="font-semibold">Landmark:</span> {addr.landmark}</p>}
                        <p>{addr.city}, {addr.state} - {addr.postalCode}, {addr.country}</p>
                      </div>
                    ) : null;
                  })()}
                </div>

                <div className="flex justify-between items-center mt-6">
                  <button onClick={() => setActiveStep(2)} className="flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-semibold shadow-sm">
                    <ArrowLeft size={14} /> Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    className={`bg-secondary hover:bg-[#0a6d1a] text-white font-bold rounded-xl text-xs py-3.5 px-8 shadow-sm ${placingOrder ? 'opacity-40 cursor-not-allowed' : ''}`}
                    disabled={placingOrder}
                  >
                    {placingOrder ? " Processing..." : 'Confirm & Pay Now'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Totals Summary Panel */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm md:sticky md:top-32">
          <h3 className="text-lg font-bold font-display text-slate-800 mb-4">Order Summary</h3>

          <div className="flex justify-between text-xs text-slate-555 mb-2">
            <span>Subtotal ({cartCount} {cartCount === 1 ? 'item' : 'items'})</span>
            <span className="font-bold text-slate-800">
              ₹{itemsPrice.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="mb-4 bg-slate-50/80 border border-slate-200/60 rounded-2xl px-4 py-3 text-left">
            <div className="space-y-2 max-h-[160px] overflow-y-auto">
              {cartItems.map((item) => (
                <div key={item.product} className="flex justify-between items-start text-xs gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-slate-800 truncate">{item.name}</p>
                    <p className="text-[10px] text-slate-450 mt-0.5">{item.quantity} x ₹{item.price.toLocaleString('en-IN')}</p>
                  </div>
                  <span className="font-bold text-slate-800 shrink-0">+₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between text-xs text-slate-550 mb-3.5">
            <span>Shipping Fee</span>
            <span>
              {shippingPrice === 0 ? <span className="text-secondary font-bold">FREE</span> : <span className="text-slate-800 font-medium">₹{shippingPrice}</span>}
            </span>
          </div>
          <div className="flex justify-between text-xs text-slate-550 mb-3.5">
            <span>Tax (18% GST)</span>
            <span className="text-slate-800 font-medium">₹{taxPrice.toLocaleString('en-IN')}</span>
          </div>
          <hr className="border-slate-100 my-4" />
          <div className="flex justify-between items-center">
            <span className="font-semibold text-slate-700 text-sm">Total Price</span>
            <span className="font-display font-bold text-xl text-secondary">₹{totalPrice.toLocaleString('en-IN')}</span>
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
            <h2 className="text-xl font-bold font-display text-slate-800">Payment Simulation</h2>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              The application is running in **Simulation Mode** because no live API credentials were configured in your environment.
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl mt-4 p-4 text-left text-xs text-slate-650 space-y-1">
              <p><strong>Payment Order ID:</strong> {simOrderId}</p>
              <p><strong>Total Amount:</strong> ₹{totalPrice.toLocaleString('en-IN')}</p>
            </div>
            <div className="flex flex-col gap-3 mt-6">
              <button
                onClick={() => handleSimulatedPayment('success')}
                className="w-full bg-secondary hover:bg-secondary/95 text-white font-bold rounded-xl text-xs py-3 shadow-sm transition-colors"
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

export default Checkout;
