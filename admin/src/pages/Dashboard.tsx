import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Building2,
  Clock,
  Package,
  ShoppingCart,
  Wrench,
  TrendingUp,
  ArrowRight,
  DollarSign,
  Award,
  RefreshCw,
  ArrowUpRight,
  ShieldCheck,
  CreditCard
} from 'lucide-react';
import api from '../services/api';

interface MoneyFlowPoint {
  date: string;
  label: string;
  customer: number;
  dealer: number;
  total: number;
}

interface DashboardStats {
  totalCustomers: number;
  totalDealers: number;
  pendingDealers: number;
  totalProducts: number;
  totalBrands: number;
  totalOrders: number;
  pendingOrders: number;
  totalServices: number;
  marketingPostsCount: number;
  allTimeRevenue: number;
  customerRevenue: number;
  dealerRevenue: number;
  moneyFlow: MoneyFlowPoint[];
}

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalCustomers: 0,
    totalDealers: 0,
    pendingDealers: 0,
    totalProducts: 0,
    totalBrands: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalServices: 0,
    marketingPostsCount: 0,
    allTimeRevenue: 0,
    customerRevenue: 0,
    dealerRevenue: 0,
    moneyFlow: []
  });
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeChartFilter, setActiveChartFilter] = useState<'TOTAL' | 'CUSTOMER' | 'DEALER'>('TOTAL');
  const [hoveredPoint, setHoveredPoint] = useState<MoneyFlowPoint | null>(null);

  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/dashboard/stats');
      if (res.data?.success) {
        setStats(res.data.data);
      }
    } catch (e) {
      console.warn('Failed to load dashboard metrics', e);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
    // Auto-refresh every 30 seconds for realtime money flow
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    fetchStats();
  };

  // SVG Chart Calculation
  const points = stats.moneyFlow && stats.moneyFlow.length > 0 ? stats.moneyFlow : [
    { date: 'Day 1', label: 'Day 1', customer: 0, dealer: 0, total: 0 },
    { date: 'Day 2', label: 'Day 2', customer: 0, dealer: 0, total: 0 },
    { date: 'Day 3', label: 'Day 3', customer: 0, dealer: 0, total: 0 },
    { date: 'Day 4', label: 'Day 4', customer: 0, dealer: 0, total: 0 },
    { date: 'Day 5', label: 'Day 5', customer: 0, dealer: 0, total: 0 },
    { date: 'Day 6', label: 'Day 6', customer: 0, dealer: 0, total: 0 },
    { date: 'Day 7', label: 'Today', customer: 0, dealer: 0, total: 0 }
  ];

  const maxVal = Math.max(...points.map((p) => p.total), 50000);
  const chartHeight = 180;
  const chartWidth = 720;
  const paddingX = 40;
  const paddingY = 25;

  const getCoordinates = (val: number, index: number) => {
    const x = paddingX + (index / (points.length - 1)) * (chartWidth - paddingX * 2);
    const normalizedY = (val / maxVal) * (chartHeight - paddingY * 2);
    const y = chartHeight - paddingY - normalizedY;
    return { x, y };
  };

  const totalPath = points
    .map((p, idx) => {
      const { x, y } = getCoordinates(
        activeChartFilter === 'CUSTOMER' ? p.customer : activeChartFilter === 'DEALER' ? p.dealer : p.total,
        idx
      );
      return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');

  const areaPath = `${totalPath} L ${chartWidth - paddingX} ${chartHeight - paddingY} L ${paddingX} ${chartHeight - paddingY} Z`;

  // Existing stats cards (retained completely without disturbing)
  const statCards = [
    {
      label: 'Total Customers',
      value: stats.totalCustomers,
      icon: Users,
      color: 'bg-blue-50 text-blue-600 border-blue-200',
      link: '/customers'
    },
    {
      label: 'Verified Dealers',
      value: stats.totalDealers,
      icon: Building2,
      color: 'bg-purple-50 text-purple-600 border-purple-200',
      link: '/dealers'
    },
    {
      label: 'Pending Dealer Reviews',
      value: stats.pendingDealers,
      icon: Clock,
      color: 'bg-amber-50 text-amber-600 border-amber-200',
      highlight: stats.pendingDealers > 0,
      link: '/dealers'
    },
    {
      label: 'Active Catalog SKUs',
      value: stats.totalProducts,
      icon: Package,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-200',
      link: '/products'
    },
    {
      label: 'Brand Partners',
      value: stats.totalBrands || 0,
      icon: Award,
      color: 'bg-indigo-50 text-indigo-600 border-indigo-200',
      link: '/brands'
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      icon: ShoppingCart,
      color: 'bg-sky-50 text-sky-600 border-sky-200',
      link: '/orders'
    },
    {
      label: 'Service Requests',
      value: stats.totalServices,
      icon: Wrench,
      color: 'bg-rose-50 text-rose-600 border-rose-200',
      link: '/services'
    }
  ];

  return (
    <div className="space-y-8">
      {/* ============================================================== */}
      {/* 1. REALTIME MONEY FLOW & FINANCIAL METRICS (PLACED ON TOP)      */}
      {/* ============================================================== */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Top Header Row with Realtime Status Badge */}
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                Realtime Money Flow & Revenue Intelligence
              </h3>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                LIVE SYNC
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Live automated transaction tracking across B2C residential shoppers and B2B wholesale dealers
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Refreshing...' : 'Refresh Flow'}</span>
            </button>
          </div>
        </div>

        {/* 3 Main Financial Count Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-100 bg-slate-50/50">
          {/* All Time Money Flow */}
          <div className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                All-Time Total Inflow
              </p>
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm">
                ₹
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900 tracking-tight">
              {loading ? '...' : `₹${stats.allTimeRevenue.toLocaleString('en-IN')}`}
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-600">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Consolidated across all payment channels</span>
            </div>
          </div>

          {/* Customer Money Flow */}
          <div className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Retail Customer Volume
              </p>
              <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-sky-700 tracking-tight">
              {loading ? '...' : `₹${stats.customerRevenue.toLocaleString('en-IN')}`}
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <span>{stats.totalCustomers} Active Registered Customers</span>
            </div>
          </div>

          {/* Dealer Money Flow */}
          <div className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Wholesale Dealer Volume
              </p>
              <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-purple-700 tracking-tight">
              {loading ? '...' : `₹${stats.dealerRevenue.toLocaleString('en-IN')}`}
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <span>{stats.totalDealers} Authorized Bulk B2B Partners</span>
            </div>
          </div>
        </div>

        {/* Realtime Interactive Chart Area */}
        <div className="p-6 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">View Channel:</span>
              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                {(['TOTAL', 'CUSTOMER', 'DEALER'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveChartFilter(filter)}
                    className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                      activeChartFilter === filter
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {filter === 'TOTAL' ? 'Total Cash Flow' : filter === 'CUSTOMER' ? 'Customer Retail' : 'Wholesale Dealer'}
                  </button>
                ))}
              </div>
            </div>

            {hoveredPoint ? (
              <div className="text-xs bg-slate-900 text-white px-3 py-1.5 rounded-lg font-medium flex items-center gap-3">
                <span className="text-slate-400">{hoveredPoint.label}:</span>
                <span className="text-emerald-400 font-bold">Total ₹{hoveredPoint.total.toLocaleString('en-IN')}</span>
                <span>(Cust: ₹{hoveredPoint.customer.toLocaleString('en-IN')} | Deal: ₹{hoveredPoint.dealer.toLocaleString('en-IN')})</span>
              </div>
            ) : (
              <span className="text-xs text-slate-400 font-medium italic">
                Hover over data nodes on timeline to inspect daily transactions
              </span>
            )}
          </div>

          {/* SVG Vector Chart */}
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="w-full h-48 select-none"
              style={{ minWidth: 500 }}
            >
              <defs>
                <linearGradient id="totalGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0284c7" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="purpleGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#9333ea" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#9333ea" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
                const y = paddingY + pct * (chartHeight - paddingY * 2);
                return (
                  <line
                    key={idx}
                    x1={paddingX}
                    y1={y}
                    x2={chartWidth - paddingX}
                    y2={y}
                    stroke="#f1f5f9"
                    strokeDasharray="4 4"
                  />
                );
              })}

              {/* Shaded Area Fill */}
              <path
                d={areaPath}
                fill={activeChartFilter === 'DEALER' ? 'url(#purpleGradient)' : 'url(#totalGradient)'}
              />

              {/* Dynamic Trend Line */}
              <path
                d={totalPath}
                fill="none"
                stroke={activeChartFilter === 'DEALER' ? '#9333ea' : activeChartFilter === 'CUSTOMER' ? '#0284c7' : '#0369a1'}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Data Nodes with Interactive Tooltip Targets */}
              {points.map((p, idx) => {
                const val = activeChartFilter === 'CUSTOMER' ? p.customer : activeChartFilter === 'DEALER' ? p.dealer : p.total;
                const { x, y } = getCoordinates(val, idx);
                const isHovered = hoveredPoint?.date === p.date;

                return (
                  <g
                    key={idx}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredPoint(p)}
                    onMouseLeave={() => setHoveredPoint(null)}
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={isHovered ? 6.5 : 4.5}
                      fill="#ffffff"
                      stroke={activeChartFilter === 'DEALER' ? '#9333ea' : '#0284c7'}
                      strokeWidth={isHovered ? 3.5 : 2.5}
                    />
                    {/* X-Axis Day Labels */}
                    <text
                      x={x}
                      y={chartHeight - 6}
                      textAnchor="middle"
                      className="text-[10px] fill-slate-400 font-medium"
                    >
                      {p.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. PENDING DEALER BANNER (IF ANY)                              */}
      {/* ============================================================== */}
      {stats.pendingDealers > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <h4 className="text-sm font-bold text-amber-900">
                {stats.pendingDealers} Dealer Application{stats.pendingDealers > 1 ? 's' : ''} Awaiting Review
              </h4>
              <p className="text-xs text-amber-700">
                Dealers cannot place wholesale purchase orders until their business profile is approved.
              </p>
            </div>
          </div>
          <Link
            to="/dealers"
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm"
          >
            Review Applications →
          </Link>
        </div>
      )}

      {/* ============================================================== */}
      {/* 3. ORIGINAL DIRECTORY COUNT CARDS (PRODUCTS, BRANDS, DEALERS...)*/}
      {/* ============================================================== */}
      <div>
        <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3">
          Directory & Catalog Counts
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {statCards.map((card, i) => {
            const Icon = card.icon;
            return (
              <Link
                key={i}
                to={card.link}
                className={`p-5 bg-white rounded-2xl border transition-all hover:shadow-md ${
                  card.highlight ? 'border-amber-400 ring-2 ring-amber-100' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                      {card.label}
                    </p>
                    <p className="text-2xl font-black text-slate-900">
                      {loading ? '...' : card.value}
                    </p>
                  </div>
                  <div className={`p-3 rounded-xl border ${card.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-3 flex items-center text-xs font-semibold text-sky-600 gap-1">
                  <span>View Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. QUICK SHORTCUTS & OPERATIONS                                */}
      {/* ============================================================== */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200">
        <h3 className="text-base font-bold text-slate-800 mb-4">Operations & Quick Shortcuts</h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Link
            to="/products"
            className="p-4 rounded-xl border border-slate-200 hover:border-sky-500 hover:bg-sky-50/30 transition-all flex items-center gap-3"
          >
            <div className="p-2.5 rounded-lg bg-sky-100 text-sky-700">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">Products Catalog</p>
              <p className="text-xs text-slate-500">View & Edit SKUs</p>
            </div>
          </Link>

          <Link
            to="/brands"
            className="p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/30 transition-all flex items-center gap-3"
          >
            <div className="p-2.5 rounded-lg bg-indigo-100 text-indigo-700">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">Brand Partners</p>
              <p className="text-xs text-slate-500">View & Edit OEM Brands</p>
            </div>
          </Link>

          <Link
            to="/customers"
            className="p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/30 transition-all flex items-center gap-3"
          >
            <div className="p-2.5 rounded-lg bg-blue-100 text-blue-700">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">Customers Desk</p>
              <p className="text-xs text-slate-500">View & Manage Users</p>
            </div>
          </Link>

          <Link
            to="/orders"
            className="p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 transition-all flex items-center gap-3"
          >
            <div className="p-2.5 rounded-lg bg-emerald-100 text-emerald-700">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">Order Dispatch</p>
              <p className="text-xs text-slate-500">Fulfill & Track Shipments</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};
