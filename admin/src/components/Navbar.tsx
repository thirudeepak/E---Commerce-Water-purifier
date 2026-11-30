import React from 'react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { Bell, ShieldCheck } from 'lucide-react';

interface NavbarProps {
  title?: string;
}

export const Navbar: React.FC<NavbarProps> = ({ title = 'Dashboard Overview' }) => {
  const { admin } = useAdminAuth();

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <h2 className="text-xl font-bold text-slate-800">{title}</h2>
      </div>

      <div className="flex items-center gap-4">
        {/* Status Pill */}
        <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>System Healthy</span>
        </div>

        {/* User Card */}
        <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
          <div className="w-9 h-9 rounded-full bg-sky-100 text-sky-700 font-bold flex items-center justify-center text-sm border border-sky-200">
            {admin?.name ? admin.name.charAt(0) : 'A'}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-sm font-semibold text-slate-800 leading-tight">
              {admin?.name || 'Administrator'}
            </p>
            <p className="text-xs text-slate-500">{admin?.email || 'admin@waterpurifier.com'}</p>
          </div>
        </div>
      </div>
    </header>
  );
};
