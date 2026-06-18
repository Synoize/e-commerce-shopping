import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Layers,
  ClipboardList,
  Users,
  LogOut,
  Globe,
  Menu,
  X,
  User
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { toast } from 'sonner';
import { ADMIN_SECRET_PATH } from '../utils/adminConfig.js';

const AdminLayout = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const navItems = [
    { name: 'Overview', path: `/${ADMIN_SECRET_PATH}`, icon: <LayoutDashboard size={18} strokeWidth={1.5} />, end: true },
    { name: 'Products', path: `/${ADMIN_SECRET_PATH}/products`, icon: <ShoppingBag size={18} strokeWidth={1.5} /> },
    { name: 'Categories', path: `/${ADMIN_SECRET_PATH}/categories`, icon: <Layers size={18} strokeWidth={1.5} /> },
    { name: 'Orders', path: `/${ADMIN_SECRET_PATH}/orders`, icon: <ClipboardList size={18} strokeWidth={1.5} /> },
    { name: 'Users', path: `/${ADMIN_SECRET_PATH}/users`, icon: <Users size={18} strokeWidth={1.5} /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-800">

      {/* 1. DESKTOP SIDEBAR (Hides on Mobile) */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-slate-200/80 h-screen sticky top-0">
        {/* Brand Banner */}
        <div className="h-16 flex items-center px-6 border-b border-slate-100 gap-2">
          <Link to="/" className="flex items-center gap-1 text-xl font-black tracking-tight">
            <span className="text-slate-955 font-extrabold bg-primary px-2 py-0.5 rounded-lg font-display">Keep</span>
            <span className="text-slate-900 font-extrabold">it</span>
          </Link>
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest bg-slate-100 px-1.5 py-0.5 rounded-md border border-slate-200/50">Admin</span>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 p-4 space-y-1.5 text-left">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium uppercase tracking-wider transition-all duration-150 ${isActive
                  ? 'bg-secondary/5 text-secondary border-l-4 border-secondary rounded-l-none'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`
              }
            >
              {item.icon}
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer Admin actions */}
        <div className="p-4 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-red-500 hover:bg-red-50 rounded-xl transition-colors"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* 2. MOBILE SIDEBAR DRAWER (Overlay Drawer) */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden fixed inset-0 bg-black/55 backdrop-blur-sm z-[150] animate-fade-in"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-64 bg-white h-screen flex flex-col shadow-2xl animate-slide-right text-left"
          >
            <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-955 font-extrabold bg-primary px-2 py-0.5 rounded-lg font-display text-lg">Keep</span>
                <span className="text-slate-900 font-extrabold text-lg">it</span>
                <span className="text-[8px] font-bold text-slate-400 uppercase bg-slate-100 px-1 py-0.5 rounded border border-slate-200/50">Admin</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <nav className="flex-1 p-4 space-y-1.5">
              {navItems.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.path}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium uppercase tracking-wider transition-all duration-150 ${isActive
                      ? 'bg-secondary/5 text-secondary border-l-4 border-secondary rounded-l-none'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                    }`
                  }
                >
                  {item.icon}
                  <span>{item.name}</span>
                </NavLink>
              ))}
            </nav>

            <div className="p-4 border-t border-slate-100">
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-red-500 hover:bg-red-50 rounded-xl transition-colors"
              >
                <LogOut size={18} strokeWidth={1.5}/>
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* 3. MAIN WORKSPACE BLOCK */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">

        {/* Main Header Top-bar */}
        <header className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-3">
            {/* Hamburger Button for mobile */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-500 hover:text-slate-800"
              title="Open Navigation Menu"
            >
              <Menu size={20} />
            </button>

            <h1 className="text-base font-black font-display text-slate-800 hidden sm:block">
              Control Panel
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {/* Back to main store website link */}
            <Link
              to="/"
              className="flex items-center gap-1.5 text-xs text-secondary hover:bg-secondary/5 px-3.5 py-2 border border-secondary/20 rounded-xl font-bold transition-all shadow-sm"
            >
              <Globe size={13} />
              <span className="hidden sm:inline">Storefront</span>
            </Link>

            {/* Admin profile snippet */}
            <div className="flex items-center gap-2 border-l border-slate-100 pl-4">
              <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-white">
                <User size={14} strokeWidth={1.5} />
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-[9px] text-secondary font-semibold">
                  Admin
                </span>
                <span className="text-[10px] font-semibold text-slate-900 truncate max-w-[140px]">
                  {user?.name}
                </span>
                
              </div>
            </div>
          </div>
        </header>

        {/* Outlet Content Port */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>

    </div>
  );
};

export default AdminLayout;
