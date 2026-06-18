import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore.js';
import { ADMIN_SECRET_PATH } from '../utils/adminConfig.js';

const AdminRoute = ({ children }) => {
  const { user, loading, isAuthChecked } = useAuthStore();

  if (loading || !isAuthChecked) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-200 border-t-secondary"></div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return <Navigate to={`/${ADMIN_SECRET_PATH}/login`} replace />;
  }

  return children;
};

export default AdminRoute;
