import React, { useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link
} from 'react-router-dom';
import { Toaster } from 'sonner';

// Layout Elements
import AppLayout from './layouts/AppLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminRoute from './components/AdminRoute.jsx';

// Customer Pages
import Home from './pages/Home.jsx';
import Products from './pages/Products.jsx';
import ProductDetails from './pages/ProductDetails.jsx';
import Wishlist from './pages/Wishlist.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderDetails from './pages/OrderDetails.jsx';
import Profile from './pages/Profile.jsx';

// Auth Pages
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';

// Admin Sub-pages
import AdminOverview from './pages/admin/AdminOverview.jsx';
import AdminProducts from './pages/admin/AdminProducts.jsx';
import AdminCategories from './pages/admin/AdminCategories.jsx';
import AdminOrders from './pages/admin/AdminOrders.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import AdminLogin from './pages/admin/AdminLogin.jsx';

// State Stores & Theme Helpers
import { useAuthStore } from './store/useAuthStore.js';
import { initTheme, applyTheme } from './utils/theme.js';
import { apiCall } from './utils/api.js';
import { ADMIN_SECRET_PATH } from './utils/adminConfig.js';

function AppContent() {
  return (
    <>
      {/* Toast alerts system */}
      <Toaster
        theme="light"
        position="bottom-left"
        richColors
        closeButton={true}
      />

      <Routes>
        {/* CUSTOMER ROUTING SECTION WRAPPED IN APPLAYOUT */}
        <Route element={<AppLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/cart" element={<Cart />} />

          {/* Protected Customer Pages */}
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders/:id"
            element={
              <ProtectedRoute>
                <OrderDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* GUEST AUTH PAGES (NO CUSTOMER OR ADMIN LAYOUT) */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path={`/${ADMIN_SECRET_PATH}/login`} element={<AdminLogin />} />

        {/* ADMIN SYSTEM SECTION WRAPPED IN ADMINLAYOUT */}
        <Route
          path={`/${ADMIN_SECRET_PATH}`}
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminOverview />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="users" element={<AdminUsers />} />
        </Route>

        {/* 404 ROUTE PAGE */}
        <Route
          path="*"
          element={
            <div className="container mx-auto px-4 py-16 text-center">
              <h2 className="text-3xl font-bold">Page Not Found</h2>
              <Link
                to="/"
                className="btn btn-primary mt-6 inline-block"
              >
                Go Back Home
              </Link>
            </div>
          }
        />
      </Routes>
    </>
  );
}

function App() {
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    // Initialize theme
    initTheme();

    // Check authentication
    checkAuth();

    // Sync theme
    const syncTheme = async () => {
      try {
        const data = await apiCall('/settings/theme');

        if (data?.theme) {
          applyTheme(data.theme);
        }
      } catch (err) {
        console.warn(
          'Could not load global theme from database',
          err
        );
      }
    };

    syncTheme();
  }, []);

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AppContent />
    </Router>
  );
}

export default App;
