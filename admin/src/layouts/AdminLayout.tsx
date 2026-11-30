import React from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { useAdminAuth } from '../context/AdminAuthContext';

export const AdminLayout: React.FC = () => {
  const { admin, isLoading } = useAdminAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sky-600"></div>
      </div>
    );
  }

  if (!admin || admin.role !== 'ADMIN') {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Derive human readable page title from current pathname
  const getPageTitle = (pathname: string) => {
    switch (pathname) {
      case '/': return 'Executive Dashboard Overview';
      case '/products': return 'Product Catalog Management';
      case '/categories': return 'Category Hierarchy';
      case '/brands': return 'Brand Partners';
      case '/dealers': return 'Dealer Verification & Approvals';
      case '/customers': return 'Customer Directory';
      case '/orders': return 'Sales & Order Management';
      case '/services': return 'Technical Service Desk';
      case '/marketing': return 'AI Social Marketing Automation';
      default: return 'Admin Management';
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title={getPageTitle(location.pathname)} />
        <main className="flex-1 p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
