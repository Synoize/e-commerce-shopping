import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  LogOut,
  LayoutDashboard,
  Menu,
  X,
  Layers,
  Palette,
  Home,
  MapPin,
  ShoppingCart
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { useCartStore } from '../store/useCartStore.js';
import { themesPresets, applyTheme, getStoredTheme } from '../utils/theme.js';
import { apiCall } from '../utils/api.js';
import { toast } from 'sonner';
import { ADMIN_SECRET_PATH } from '../utils/adminConfig.js';

const Header = () => {
  const navigate = useNavigate();
  const { user, wishlist, logout, deliveryAddress, setLocationModalOpen } = useAuthStore();
  const { cartItems } = useCartStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState('indigo');

  const profileDropdownRef = useRef(null);
  const themeDropdownRef = useRef(null);

  useEffect(() => {
    setCurrentTheme(getStoredTheme());

    const handleClickOutside = (event) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
      if (themeDropdownRef.current && !themeDropdownRef.current.contains(event.target)) {
        setThemeDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotalPrice = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${searchQuery.trim()}`);
    } else {
      navigate('/products');
    }
  };

  const handleLogout = async () => {
    await logout();
    setProfileDropdownOpen(false);
    setMenuOpen(false);
    toast.success('Logged out successfully');
    navigate('/');
  };

  const handleThemeChange = async (themeKey) => {
    try {
      applyTheme(themeKey);
      setCurrentTheme(themeKey);
      setThemeDropdownOpen(false);

      // Save theme update globally to database via API
      await apiCall('/settings/theme', {
        method: 'PUT',
        body: { theme: themeKey }
      });
      toast.success(`Theme updated globally to ${themesPresets[themeKey].name}!`);
    } catch (err) {
      toast.error('Failed to update global theme on server');
    }
  };

  const [showSearch, setShowSearch] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white h-24 sm:h-20 py-3 flex items-start sm:items-center shadow">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between w-full">

          {/* DESKTOP HEADER (Hides on Mobile) */}
          <div className="hidden lg:flex items-center justify-between w-full">
            {/* Logo & Location */}
            <div className="flex items-center gap-6">
              <Link to="/" className="flex items-center gap-1 text-2xl font-black tracking-tight">
                <span className="text-slate-955 font-extrabold bg-primary px-2.5 py-0.5 rounded-lg font-display">Keep</span>
                <span className="text-slate-900 font-extrabold">it</span>
              </Link>

              <div
                onClick={() => setLocationModalOpen(true)}
                className="flex items-center gap-2 max-w-[200px] border-l pl-4 py-1 cursor-pointer hover:opacity-85 transition-opacity group"
              >
                <MapPin size={20} strokeWidth={1} className="text-secondary group-hover:scale-110 transition-transform" />
                <div className="flex flex-col text-left leading-none">
                  <span className="text-[11px] font-bold text-slate-800 uppercase tracking-tight">Delivery Location</span>
                  <span className="text-[10px] text-slate-400 mt-0.5 truncate font-medium max-w-[125px]" title={deliveryAddress || 'Select Location'}>
                    {deliveryAddress || 'Select Pincode'}
                  </span>
                </div>
              </div>
            </div>

            {/* Global Search Bar */}
            <form onSubmit={handleSearchSubmit} className="flex-1 max-w-lg mx-6 flex items-center bg-slate-50 border rounded-lg px-3 py-2.5 focus-within:border-secondary focus-within:bg-white focus-within:shadow-sm transition-all">
              <Search size={18} strokeWidth={1} className="text-slate-500 mr-2.5" />
              <input
                type="text"
                placeholder='Search products...'
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent text-sm text-slate-500 placeholder-slate-400 outline-none"
              />
            </form>

            {/* Actions */}
            <nav className="flex items-center gap-4">
              {/* <Link to="/products" className="text-sm font-bold text-slate-600 hover:text-slate-950 transition-colors">Shop</Link> */}

              {/* Theme Settings (Admin Only) */}
              {user && user.role === 'admin' && (
                <div className="relative" ref={themeDropdownRef}>
                  <button
                    onClick={() => { setThemeDropdownOpen(!themeDropdownOpen); setProfileDropdownOpen(false); }}
                    className="p-2 text-slate-500 hover:text-secondary transition-colors flex items-center gap-1"
                    title="Change Theme Colors"
                  >
                    <Palette size={20} strokeWidth={1}/>
                  </button>
                  <div 
                    className={`absolute right-0 mt-3 w-48 bg-white border border-slate-200 rounded-xl py-2 shadow-2xl z-50 transition-all duration-200 ease-out origin-top transform ${
                      themeDropdownOpen 
                        ? 'opacity-100 scale-y-100 translate-y-0 pointer-events-auto' 
                        : 'opacity-0 scale-y-0 -translate-y-2 pointer-events-none'
                    }`}
                  >
                    <p className="text-xs font-semibold text-slate-400 px-4 py-1">Select Theme Color</p>
                    <hr className="border-slate-100 my-1" />
                    {Object.keys(themesPresets).map((key) => (
                      <button
                        key={key}
                        onClick={() => handleThemeChange(key)}
                        className={`flex items-center gap-3 w-full px-4 py-2 text-xs text-left hover:bg-slate-50 transition-colors ${currentTheme === key ? 'text-secondary font-bold' : 'text-slate-600'}`}
                      >
                        <span className={`w-3.5 h-3.5 rounded-full bg-gradient-to-r ${themesPresets[key].colorClass}`}></span>
                        <span>{themesPresets[key].name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {user && (
                <Link to="/wishlist" className="relative text-slate-500 hover:text-slate-700 transition-colors" title="Wishlist">
                  <Heart size={20} strokeWidth={1} />
                  {wishlist.length > 0 && (
                    <span className="absolute top-1 right-0 bg-rose-500 text-white text-[9px] font-medium w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                      {wishlist.length}
                    </span>
                  )}
                </Link>
              )}

              {/* Profile dropdown */}
              {user ? (
                <div className="relative" ref={profileDropdownRef}>
                  <button
                    onClick={() => { setProfileDropdownOpen(!profileDropdownOpen); setThemeDropdownOpen(false); }}
                    className="flex items-center gap-2 text-xs text-slate-650 hover:text-slate-950 font-medium cursor-pointer"
                  >
                     <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-white font-semibold">
                        <User size={16} strokeWidth={1.5} />
                      </div>
                    My Account
                  </button>

                  <div 
                    className={`absolute right-0 mt-3 w-56 bg-white border border-slate-200 rounded-xl py-1.5 shadow-sm z-50 transition-all duration-200 ease-out origin-top transform ${
                      profileDropdownOpen 
                        ? 'opacity-100 scale-y-100 translate-y-0 pointer-events-auto' 
                        : 'opacity-0 scale-y-0 -translate-y-2 pointer-events-none'
                    }`}
                  >
                    <div className="flex items-center gap-3 px-4 py-1.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-white font-semibold">
                        {user?.name?.charAt(0)?.toUpperCase()}
                      </div>

                      <div className="min-w-0 text-left">
                        <h3 className="truncate text-xs font-bold text-slate-800">
                          {user?.name}
                        </h3>

                        <p className="truncate text-[10px] text-slate-500 font-medium">
                          {user?.email}
                        </p>
                      </div>
                    </div>
                    <hr className="border-slate-100 my-1" />

                    <div className="space-y-0.5">
                      <Link
                        to="/profile"
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors text-left"
                        onClick={() => setProfileDropdownOpen(false)}
                      >
                        <User size={14} className="text-slate-400" /> My Profile
                      </Link>

                      <Link
                        to="/profile?tab=orders"
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors text-left"
                        onClick={() => setProfileDropdownOpen(false)}
                      >
                        <ShoppingBag size={14} className="text-slate-400" /> My Orders
                      </Link>

                      <Link
                        to="/profile?tab=addresses"
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors text-left"
                        onClick={() => setProfileDropdownOpen(false)}
                      >
                        <MapPin size={14} className="text-slate-400" /> Delivery Addresses
                      </Link>

                      <Link
                        to="/wishlist"
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors text-left"
                        onClick={() => setProfileDropdownOpen(false)}
                      >
                        <Heart size={14} className="text-slate-400" /> My Wishlist
                      </Link>

                      <Link
                        to="/cart"
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors text-left"
                        onClick={() => setProfileDropdownOpen(false)}
                      >
                        <ShoppingCart size={14} className="text-slate-400" /> My Cart
                      </Link>

                      {user.role === 'admin' && (
                        <>
                          <hr className="border-slate-100" />
                          <Link
                            to={`/${ADMIN_SECRET_PATH}`}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-secondary hover:bg-slate-50 transition-colors text-left"
                            onClick={() => setProfileDropdownOpen(false)}
                          >
                            <LayoutDashboard size={14} /> Admin Dashboard
                          </Link>
                        </>
                      )}
                    </div>

                    <hr className="border-slate-100 my-1" />
                    <button onClick={handleLogout} className="flex items-center gap-2.5 w-full text-left px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-50 transition-colors">
                      <LogOut size={14} /> Log Out
                    </button>
                  </div>
                </div>
              ) : (
                <Link to="/login" className="text-sm px-6 py-2.5 rounded-xl border border-secondary hover:text-secondary/80 font-semibold text-secondary">Sign In</Link>
              )}

              {/* Cart Button */}
              <Link to="/cart" className="flex items-center gap-3 bg-secondary hover:bg-secondary/95 text-white px-4 py-2.5 rounded-xl font-bold transition-all text-sm shadow-sm">
                <div className="flex flex-col items-start leading-none text-left font-semibold">
                  <span className="text-[9px] opacity-80 uppercase font-medium">My Cart</span>
                  {cartCount > 0 ? (
                    <span className="text-xs">₹{cartTotalPrice.toLocaleString('en-IN')}</span>
                  ) : (
                    <span className="text-xs">No Item</span>
                  )}
                </div>
                <div className="w-[0.1px] h-6 bg-white/50"></div>
                <div className="relative">
                  <ShoppingBag size={18} strokeWidth={1} />
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-primary text-white text-[9px] font-medium w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                      {cartCount}
                    </span>
                  )}
                </div>
              </Link>
            </nav>
          </div>

          {/* MOBILE HEADER (Hides on Desktop) */}
          <div className="lg:hidden flex flex-col w-full">
            <div className="flex items-center justify-between w-full mb-3">

              <div
                onClick={() => setLocationModalOpen(true)}
                className="group flex items-center gap-2 text-left cursor-pointer active:opacity-75 transition-opacity"
              >
                <MapPin size={20} strokeWidth={1} className="text-secondary group-hover:scale-110 transition-transform" />
                <div className="flex flex-col text-left leading-none">
                  <span className="text-[11px] font-bold text-slate-800 uppercase tracking-tight">Delivery Location</span>
                  <span className="text-[10px] text-slate-400 mt-0.5 truncate font-medium max-w-[125px]" title={deliveryAddress || 'Select Location'}>
                    {deliveryAddress || 'Select Pincode'}
                  </span>
                </div>
              </div>

              {user ? (
                <Link to="/profile" className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 text-secondary">
                  <User size={16} />
                </Link>
              ) : (
                <Link to="/login" className="text-xs px-3 py-1 rounded-lg border border-secondary hover:text-secondary/80 font-semibold text-secondary">Sign In</Link>
              )}
            </div>
            <div className="flex items-end justify-center">
              {/* Logo */}
              <div
                className={`overflow-hidden transition-all duration-300 ${showSearch ? "w-0 opacity-0" : "w-auto opacity-100"
                  }`}
              >
                <Link
                  to="/"
                  className="flex items-center gap-1 text-sm text-slate-900  font-bold tracking-tight whitespace-nowrap"
                >
                  <span className="bg-primary px-2.5 py-1 rounded-lg font-display font-extrabold">
                    Keep
                  </span>
                  <span className="font-extrabold">
                    it
                  </span>
                </Link>
              </div>

              {/* Search Bar */}
              <div
                className={`ml-auto flex items-center transition-all duration-300 ${showSearch ? "w-full" : "w-auto"
                  }`}
              >
                {showSearch ? (
                  <form
                    onSubmit={handleSearchSubmit}
                    className="flex items-center w-full bg-slate-50 rounded-lg px-2 py-2 border border-slate-200"
                  >
                    <Search size={14} strokeWidth={1} className="text-slate-400 mr-2" />

                    <input
                      type="text"
                      placeholder='Search "headphones"...'
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="flex-1 bg-transparent outline-none text-xs"
                      autoFocus
                    />

                    <button
                      type="button"
                      onClick={() => setShowSearch(false)}
                    >
                      <X size={16} strokeWidth={1} className="text-slate-400" />
                    </button>
                  </form>
                ) : (
                  <button
                    onClick={() => setShowSearch(true)}
                  >
                    <Search size={18} strokeWidth={1} className="text-slate-400" />
                  </button>
                )}
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* MOBILE BOTTOM NAVIGATION BAR (App-like navigation at bottom) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 bg-white py-2.5 px-6 flex items-center justify-between shadow-[0_-0px_7px_rgba(0,0,0,0.15)] z-50">
        <Link to="/" className="flex flex-col items-center gap-0.5 text-slate-500 hover:text-secondary transition-colors">
          <Home size={20} strokeWidth={1} />
          <span className="text-[10px] font-semibold">Home</span>
        </Link>
        <Link to="/products" className="flex flex-col items-center gap-0.5 text-slate-500 hover:text-secondary transition-colors">
          <ShoppingBag size={20} strokeWidth={1} />
          <span className="text-[10px] font-semibold">Categories</span>
        </Link>
        <button onClick={() => navigate('/products')} className="flex flex-col items-center gap-0.5 text-slate-500 hover:text-secondary transition-colors">
          <Search size={20} strokeWidth={1} />
          <span className="text-[10px] font-semibold">Search</span>
        </button>
        <Link to="/cart" className="relative flex flex-col items-center gap-0.5 text-slate-500 hover:text-secondary transition-colors">
          <ShoppingCart size={20} strokeWidth={1} />
          <span className="text-[10px] font-semibold">Cart</span>
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-2 bg-secondary text-white text-[9px] font-medium w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
              {cartCount}
            </span>
          )}
        </Link>
        <Link to="/profile" className="flex flex-col items-center gap-0.5 text-slate-500 hover:text-secondary transition-colors">
          <User size={20} strokeWidth={1} />
          <span className="text-[10px] font-semibold">Profile</span>
        </Link>
      </div>
    </>
  );
};

export default Header;
