import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AdminLayout } from '../layouts/AdminLayout';
import { Login } from '../pages/Login';
import { Dashboard } from '../pages/Dashboard';
import { ProductList } from '../pages/Products/ProductList';
import { DealerList } from '../pages/Dealers/DealerList';
import { CategoryList } from '../pages/Categories/CategoryList';
import { BrandList } from '../pages/Brands/BrandList';
import { CustomerList } from '../pages/Customers/CustomerList';
import { OrderList } from '../pages/Orders/OrderList';
import { ServiceDesk } from '../pages/Services/ServiceDesk';
import { AutomationHistory } from '../pages/Marketing/AutomationHistory';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />
  },
  {
    path: '/',
    element: <AdminLayout />,
    children: [
      {
        index: true,
        element: <Dashboard />
      },
      {
        path: 'products',
        element: <ProductList />
      },
      {
        path: 'dealers',
        element: <DealerList />
      },
      {
        path: 'orders',
        element: <OrderList />
      },
      {
        path: 'services',
        element: <ServiceDesk />
      },
      {
        path: 'categories',
        element: <CategoryList />
      },
      {
        path: 'brands',
        element: <BrandList />
      },
      {
        path: 'customers',
        element: <CustomerList />
      },
      {
        path: 'marketing',
        element: <AutomationHistory />
      },
      {
        path: '*',
        element: <Navigate to="/" replace />
      }
    ]
  }
]);
