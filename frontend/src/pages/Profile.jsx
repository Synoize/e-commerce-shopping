import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { User, MapPin, ShoppingBag, Plus, Trash2, ArrowRight, Phone, Eye, EyeOff, UserRoundCheck, X } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { apiCall } from '../utils/api.js';
import SEO from '../components/SEO.jsx';
import { toast } from 'sonner';
import ButtonLoader from '../components/ButtonLoader.jsx';

const Profile = () => {
  const { user, addresses, addAddress, removeAddress, updateProfile, checkAuth } = useAuthStore();
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState('orders'); // tabs: orders, addresses, profile
  const [myOrders, setMyOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Profile Form States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Address Form States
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

  const loadOrders = async () => {
    setLoadingOrders(true);
    try {
      const data = await apiCall('/orders/myorders');
      setMyOrders(data);
    } catch (err) {
      console.error('Failed to load orders list:', err);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    if (tabParam && ['orders', 'addresses', 'profile'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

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

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setPhone(user.phone || '');
    }
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (password && password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setUpdatingProfile(true);
    try {
      const body = { name, email, phone };
      if (password) body.password = password;
      await updateProfile(body);
      toast.success('Profile updated successfully');
      setPassword('');
      setConfirmPassword('');
      setShowPassword(false);
      setShowConfirmPassword(false);
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (!street || !city || !state || !postalCode) {
      toast.error('Please fill in all address fields');
      return;
    }
    setSavingAddress(true);
    try {
      await addAddress({ street, landmark, city, state, postalCode, country, isDefault });
      toast.success('Address saved successfully');
      setShowAddressForm(false);
      setStreet('');
      setLandmark('');
      setCity('');
      setState('');
      setPostalCode('');
      setLocalities([]);
      setIsDefault(false);
    } catch (err) {
      toast.error(err.message || 'Failed to save address');
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (addrId) => {
    if (window.confirm('Delete this address?')) {
      try {
        await removeAddress(addrId);
        toast.success('Address deleted successfully');
      } catch (err) {
        toast.error('Failed to delete address');
      }
    }
  };

  return (
    <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-12">
      <SEO
        title="My Profile | Dashboard"
        description="Manage your profile details, edit shipping addresses, and track/view past orders at AirBebin."
        keywords="user profile, order history, shipping addresses"
      />
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8 items-start">
        {/* Left Column: Navigation Tabs Card */}
        <aside className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm md:sticky md:top-32">
          <div className="relative text-center mb-6">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center text-white mx-auto shadow-sm">
              {user?.role === 'admin' ? <UserRoundCheck size={28} strokeWidth={1.5} /> : <User size={28} strokeWidth={1.5} />}
            </div>
            <h3 className="text-slate-800 font-bold font-display text-base mt-3 truncate">{user?.name}</h3>
            <p className="text-slate-500 text-xs truncate mt-0.5">{user?.email}</p>
            {user?.phone && <p className="text-slate-450 text-[11px] truncate mt-0.5">{user?.phone}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <button
              onClick={() => { setActiveTab('orders'); loadOrders(); }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${activeTab === 'orders'
                ? 'border-l-2 border-secondary bg-secondary/5 text-secondary rounded-l-none'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`}
            >
              <ShoppingBag size={15} /> My Orders
            </button>
            <button
              onClick={() => setActiveTab('addresses')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${activeTab === 'addresses'
                ? 'border-l-2 border-secondary bg-secondary/5 text-secondary rounded-l-none'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`}
            >
              <MapPin size={15} /> Saved Addresses
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${activeTab === 'profile'
                ? 'border-l-2 border-secondary bg-secondary/5 text-secondary rounded-l-none'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`}
            >
              <User size={15} /> Settings
            </button>
          </div>
        </aside>

        {/* Right Column: Tab Content Panel */}
        <main className="min-h-[450px]">
          {/* TAB 1: My Orders */}
          {activeTab === 'orders' && (
            <div>
              <h2 className="text-lg font-bold font-display text-slate-800 mb-6">Order History</h2>

              {loadingOrders ? (
                <div className="flex justify-center min-h-[50vh] py-12">
                  <ButtonLoader />
                </div>
              ) : myOrders.length === 0 ? (
                <div className="text-center min-h-[50vh] py-12">
                  <ShoppingBag size={38} className="text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-550 text-sm">You haven't placed any orders yet.</p>
                  <Link to="/products" className="inline-block bg-[#0C831F] hover:bg-[#0a6d1a] text-white font-bold mt-6 rounded-full px-6 py-2.5 text-xs shadow-sm">Shop Premium Products</Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {myOrders.map(order => (
                    <div key={order._id} className="flex flex-row sm:items-center justify-between gap-4 p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
                      <div>
                        <p className="text-xs text-slate-500">Order ID: <strong className="text-slate-800">#{order._id.substring(18)}</strong></p>
                        <p className="text-[10px] text-slate-400 mt-1">Placed on: {new Date(order.createdAt).toLocaleDateString()}</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {order.orderItems.map((item, idx) => (
                            <span key={idx} className="bg-slate-100 text-[10px] text-slate-655 px-2 py-0.5 rounded-md">
                              {item.name.substring(0, 15)}... (×{item.quantity})
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col items-center sm:items-end justify-between sm:justify-start gap-2">
                        <div className="text-right">
                          <p className="font-display font-extrabold text-slate-800 text-sm">₹{order.totalPrice.toLocaleString('en-IN')}</p>
                          <span className={`badge text-[9px] mt-1.5 ${order.orderStatus === 'Cancelled' ? 'badge-danger' :
                            order.orderStatus === 'Delivered' ? 'badge-success' : 'badge-info'
                            }`}>
                            {order.orderStatus}
                          </span>
                        </div>

                        <Link to={`/orders/${order._id}`} className="flex items-center gap-1 text-xs text-secondary font-semibold hover:underline">
                          Track details <ArrowRight size={13} />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Saved Addresses */}
          {activeTab === 'addresses' && (
            <div>
              <div className="flex items-center justify-between gap-4 mb-6">
                <h2 className="text-lg font-bold font-display text-slate-800">Shipping Addresses</h2>
                {!showAddressForm && (
                  <button onClick={() => setShowAddressForm(true)} className="flex items-center gap-1.5 px-4 py-2 bg-secondary hover:bg-secondary/95 text-white font-bold text-xs rounded-xl hover:-translate-y-0.5 transition-all shadow-sm">
                    <Plus size={14} /> Add Address
                  </button>
                )}
              </div>

              {showAddressForm && (
                <form onSubmit={handleSaveAddress} className="mb-8 border border-slate-200 rounded-2xl p-5 bg-slate-50 text-left">
                  <h4 className="font-bold text-sm text-slate-800">New Shipping Details</h4>

                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div className="form-group relative">
                      <label className="form-label text-xs text-slate-600 flex justify-between items-center">
                        <span>Postal Code</span>
                        {fetchingLocation && <span className="text-[10px] text-secondary font-bold animate-pulse">Resolving...</span>}
                      </label>
                      <input
                        type="text"
                        maxLength={6}
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, ''))}
                        placeholder="6-digit pincode"
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label text-xs text-slate-600">Country</label>
                      <input type="text" value={country} onChange={(e) => setCountry(e.target.value)} className="form-control" />
                    </div>
                  </div>

                  {localities.length > 0 && (
                    <div className="form-group">
                      <label className="form-label text-xs text-slate-600 font-bold block mb-1">Select Locality / Area</label>
                      <select
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val) {
                            setStreet(val);
                          }
                        }}
                        className="bg-white border border-slate-200 rounded-xl text-xs font-semibold px-4 py-2.5 w-full outline-none focus:border-secondary shadow-sm"
                      >
                        <option value="">-- Choose Locality --</option>
                        {localities.map((loc, idx) => (
                          <option key={idx} value={loc.Name}>
                            {loc.Name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="form-group">
                    <label className="form-label text-xs text-slate-600">Street Address</label>
                    <input
                      type="text"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="Flat no., Building name, Street address"
                      className="form-control"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label text-xs text-slate-600">Landmark</label>
                    <input
                      type="text"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="E.g. Near main park, behind temple"
                      className="form-control"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="form-group">
                      <label className="form-label text-xs text-slate-600">City</label>
                      <input type="text" value={city} onChange={(e) => setCity(e.target.value)} className="form-control" />
                    </div>
                    <div className="form-group">
                      <label className="form-label text-xs text-slate-600">State</label>
                      <input type="text" value={state} onChange={(e) => setState(e.target.value)} className="form-control" />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs text-slate-500 cursor-pointer select-none mb-4">
                    <input type="checkbox" checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} className="w-4 h-4 rounded text-secondary accent-secondary" />
                    <span>Mark as Default Address</span>
                  </label>

                  <div className="flex gap-4">
                    <button type="submit" className="flex items-center justify-center gap-1.5 px-4 py-2 bg-secondary hover:bg-secondary/95 text-white font-bold text-xs rounded-xl shadow-sm" disabled={savingAddress}>
                      {savingAddress ? <div className="spinner"></div> : 'Save Address'}
                    </button>
                    <button type="button" onClick={() => { setShowAddressForm(false); setStreet(''); setLandmark(''); setCity(''); setState(''); setPostalCode(''); setLocalities([]); setIsDefault(false); }} className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 shadow-sm">
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {addresses.length === 0 ? (
                <p className="text-xs text-slate-500 italic py-4">No shipping addresses configured. Click 'Add Address' to set one up.</p>
              ) : (
                <div className="space-y-4">
                  {addresses.map(addr => (
                    <div key={addr._id} className="relative flex items-start justify-between gap-4 p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
                      <div>
                        <span className="absolute top-4 right-4 bg-slate-100 text-[9px] font-bold uppercase px-2 py-0.5 rounded text-slate-500">
                          {addr.isDefault ? 'Default Address' : 'Shipping Address'}
                        </span>
                        <p className="text-xs text-slate-800 font-semibold">{addr.street}</p>
                        {addr.landmark && <p className="text-xs text-slate-500 mt-0.5"><span className="font-semibold text-slate-600">Landmark:</span> {addr.landmark}</p>}
                        <p className="text-xs text-slate-500 mt-1">{addr.city}, {addr.state} - {addr.postalCode}, {addr.country}</p>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => handleDeleteAddress(addr._id)}
                        className="absolute -top-3 -right-3 flex h-7 w-7 items-center justify-center rounded-full bg-white border border-slate-200 text-slate-400 hover:bg-red-50 hover:border-red-200 hover:text-red-500 transition-all duration-200"
                        title="Delete Address"
                      >
                        <X size={14} strokeWidth={2} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Account Settings */}
          {activeTab === 'profile' && (
            <div>
              <h2 className="text-lg font-bold font-display text-slate-800 mb-6">Account Settings</h2>

              <form onSubmit={handleUpdateProfile} className="flex flex-col gap-4 max-w-xl">
                <div className="form-group mb-0">
                  <label className="form-label text-xs text-slate-600">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="form-control"
                    required
                  />
                </div>

                <div className="form-group mb-0">
                  <label className="form-label text-xs text-slate-600">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="form-control"
                    required
                  />
                </div>

                <div className="form-group mb-0">
                  <label className="form-label text-xs text-slate-600">Phone Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="form-control"
                    required
                  />
                </div>

                <hr className="border-slate-100 my-4" />
                <h4 className="font-bold text-sm text-slate-800">Update Password</h4>

                <div className="form-group mb-0">
                  <label className="form-label text-xs text-slate-600">New Password (leave blank to keep current)</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="form-control pr-10"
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

                <div className="form-group mb-0">
                  <label className="form-label text-xs text-slate-600">Confirm New Password</label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="form-control pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className={`bg-secondary hover:bg-secondary/95 text-white font-bold text-xs py-3.5 rounded-xl flex items-center justify-center transition-all shadow-sm ${updatingProfile ? 'opacity-40 cursor-not-allowed' : ''
                    }`}
                  disabled={updatingProfile}
                >
                  {updatingProfile ? <div className="spinner"></div> : 'Save Profile Changes'}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Profile;
