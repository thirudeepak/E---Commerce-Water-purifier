import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  Trash2,
  Search,
  Phone,
  Mail,
  Calendar,
  AlertTriangle,
  PauseCircle,
  PlayCircle,
  ShieldAlert,
  CheckCircle,
  Wrench,
  ShoppingBag,
  Eye,
  Edit,
  MapPin,
  Clock
} from 'lucide-react';
import api from '../../services/api';
import { Pagination } from '../../components/Pagination';
import { AddressMapCard } from '../../components/AddressMapCard';

interface CustomerAddress {
  id: number;
  full_name: string;
  phone: string;
  address_line_1: string;
  city: string;
  state: string;
  pincode: string;
  latitude?: number | string | null;
  longitude?: number | string | null;
  is_default: boolean;
}

interface CustomerOrder {
  id: number;
  order_number: string;
  total_amount: number | string;
  order_status: string;
  payment_status: string;
  created_at: string;
  items?: Array<{ id: number; product_name: string; quantity: number }>;
}

interface CustomerService {
  id: number;
  preferred_date: string;
  preferred_time: string;
  status: string;
  description?: string;
}

interface Customer {
  id: number;
  firebase_uid: string;
  name: string;
  email: string;
  phone?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  created_at: string;
  order_count?: number;
  service_count?: number;
  active_service_count?: number;
  addresses?: CustomerAddress[];
  orders?: CustomerOrder[];
  service_bookings?: CustomerService[];
}

export const CustomerList: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(15);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [viewLoading, setViewLoading] = useState(false);

  // Form state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formStatus, setFormStatus] = useState<'ACTIVE' | 'SUSPENDED' | 'INACTIVE'>('ACTIVE');
  const [submitting, setSubmitting] = useState(false);

  // Action loading state
  const [processingId, setProcessingId] = useState<number | null>(null);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const params: any = {
        page: currentPage,
        limit: itemsPerPage
      };
      if (filterStatus !== 'ALL') params.status = filterStatus;
      if (searchTerm.trim()) params.search = searchTerm.trim();

      const res = await api.get('/admin/customers', { params });
      if (res.data?.success) {
        setCustomers(res.data.data);
        if (res.data.pagination) {
          setTotalPages(res.data.pagination.totalPages || 1);
          setTotalItems(res.data.pagination.total || res.data.data.length);
        }
      }
    } catch (e) {
      console.warn('Failed to load customers', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomers();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm, filterStatus, currentPage, itemsPerPage]);

  const handleOpenView = async (customer: Customer) => {
    setViewingCustomer(customer);
    setViewLoading(true);
    try {
      const res = await api.get(`/admin/customers/${customer.id}`);
      if (res.data?.success && res.data.data) {
        setViewingCustomer(res.data.data);
      }
    } catch (e) {
      console.warn('Error fetching customer details', e);
    } finally {
      setViewLoading(false);
    }
  };

  const handleOpenEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormName(customer.name);
    setFormEmail(customer.email);
    setFormPhone(customer.phone || '');
    setFormStatus(customer.status);
  };

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.trim()) {
      alert('Name and Email are required.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingCustomer) {
        const res = await api.put(`/admin/customers/${editingCustomer.id}`, {
          name: formName.trim(),
          email: formEmail.trim(),
          phone: formPhone.trim() || null,
          status: formStatus
        });
        alert(res.data?.message || 'Customer profile updated successfully.');
        setEditingCustomer(null);
      } else {
        const res = await api.post('/admin/customers', {
          name: formName.trim(),
          email: formEmail.trim(),
          phone: formPhone.trim() || null,
          status: formStatus
        });
        alert(res.data?.message || 'Customer created successfully.');
        setIsAddModalOpen(false);
      }

      fetchCustomers();
    } catch (err: any) {
      alert(err.message || 'Operation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleSuspend = async (customer: Customer) => {
    const nextStatus = customer.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
    const actionLabel = nextStatus === 'SUSPENDED' ? 'SUSPEND' : 'REACTIVATE';

    if (!window.confirm(`Are you sure you want to ${actionLabel} account for "${customer.name}"?`)) {
      return;
    }

    setProcessingId(customer.id);
    try {
      const res = await api.patch(`/admin/customers/${customer.id}/status`, {
        status: nextStatus
      });
      alert(res.data?.message || `Customer status updated to ${nextStatus}.`);
      setCustomers((prev) =>
        prev.map((c) => (c.id === customer.id ? { ...c, status: nextStatus } : c))
      );
    } catch (err: any) {
      alert(err.message || 'Failed updating status.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleHoldServices = async (customer: Customer) => {
    if (
      !window.confirm(
        `Are you sure you want to FREEZE / HOLD all active service requests for customer "${customer.name}"? Active technician visits will be paused.`
      )
    ) {
      return;
    }

    setProcessingId(customer.id);
    try {
      const res = await api.patch(`/admin/customers/${customer.id}/hold-services`);
      alert(res.data?.message || 'Customer services placed on hold successfully.');
      fetchCustomers();
    } catch (err: any) {
      alert(err.message || 'Failed placing services on hold.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleDeleteCustomer = async (customer: Customer) => {
    if (
      !window.confirm(
        `Are you sure you want to remove customer "${customer.name}"? If they have historical orders, their account will be deactivated instead to preserve order records.`
      )
    ) {
      return;
    }

    setProcessingId(customer.id);
    try {
      const res = await api.delete(`/admin/customers/${customer.id}`);
      alert(res.data?.message || 'Customer removed.');
      fetchCustomers();
    } catch (err: any) {
      alert(err.message || 'Failed removing customer.');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900 tracking-tight">
            Customer Directory ({customers.length})
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Manage residential water purifier customers, review service status, apply account suspensions & holds
          </p>
        </div>

        <button
          onClick={() => {
            setFormName('');
            setFormEmail('');
            setFormPhone('');
            setFormStatus('ACTIVE');
            setIsAddModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Customer</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search customers by name, email, or mobile number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-1.5 self-stretch sm:self-auto overflow-x-auto">
          {['ALL', 'ACTIVE', 'SUSPENDED', 'INACTIVE'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                filterStatus === st
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3.5">Customer Profile</th>
                <th className="px-6 py-3.5">Contact Details</th>
                <th className="px-6 py-3.5">Orders & Services</th>
                <th className="px-6 py-3.5">Account Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-slate-400">
                    Loading customer accounts...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12">
                    <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-slate-500 font-medium text-sm">No customers matching criteria</p>
                    <p className="text-xs text-slate-400">Try modifying your search or create a new customer record.</p>
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                    {/* Profile */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-sky-100 border border-sky-200 flex items-center justify-center font-bold text-sky-700 shrink-0 text-sm">
                          {c.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{c.name}</p>
                          <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            Joined {new Date(c.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Contact */}
                    <td className="px-6 py-4">
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-1.5 text-slate-700">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          <span>{c.email}</span>
                        </div>
                        {c.phone && (
                          <div className="flex items-center gap-1.5 text-slate-600">
                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                            <span>{c.phone}</span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Orders & Services */}
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1.5 items-center">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          <ShoppingBag className="w-3 h-3 text-slate-500" />
                          {c.order_count ?? 0} Orders
                        </span>

                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border ${
                          (c.active_service_count ?? 0) > 0
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}>
                          <Wrench className="w-3 h-3 text-amber-600" />
                          {c.active_service_count ?? 0} Active / {c.service_count ?? 0} Total
                        </span>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                          c.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : c.status === 'SUSPENDED'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {c.status === 'ACTIVE' && <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />}
                        {c.status === 'SUSPENDED' && <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />}
                        {c.status === 'INACTIVE' && <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />}
                        <span>{c.status}</span>
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1 justify-end">
                        {/* View/ID */}
                        <button
                          onClick={() => handleOpenView(c)}
                          className="p-1.5 text-slate-500 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
                          title="View Customer Profile"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* Edit/ID */}
                        <button
                          onClick={() => handleOpenEdit(c)}
                          className="p-1.5 text-slate-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                          title="Edit Customer"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        {/* Suspend / Reactivate */}
                        <button
                          onClick={() => handleToggleSuspend(c)}
                          disabled={processingId === c.id}
                          className={`p-1.5 rounded-lg border transition-colors ${
                            c.status === 'SUSPENDED'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                          }`}
                          title={c.status === 'SUSPENDED' ? 'Reactivate customer account' : 'Suspend customer account'}
                        >
                          {c.status === 'SUSPENDED' ? (
                            <PlayCircle className="w-4 h-4" />
                          ) : (
                            <PauseCircle className="w-4 h-4" />
                          )}
                        </button>

                        {/* Hold Services button */}
                        <button
                          onClick={() => handleHoldServices(c)}
                          disabled={processingId === c.id || (c.active_service_count ?? 0) === 0}
                          className="p-1.5 rounded-lg border border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100 disabled:opacity-30 transition-colors"
                          title="Freeze and put all pending/assigned service requests on hold"
                        >
                          <ShieldAlert className="w-4 h-4" />
                        </button>

                        {/* Remove button */}
                        <button
                          onClick={() => handleDeleteCustomer(c)}
                          disabled={processingId === c.id}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Remove Customer Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Integrated Pagination Component */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onLimitChange={setItemsPerPage}
        />
      </div>

      {/* ============================================================== */}
      {/* VIEW CUSTOMER MODAL (view/id)                                  */}
      {/* ============================================================== */}
      {viewingCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-sky-100 text-sky-800">
                  ID #{viewingCustomer.id}
                </span>
                <h4 className="font-bold text-slate-900">Customer 360° Profile Inspector</h4>
              </div>
              <button
                onClick={() => setViewingCustomer(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-6 overflow-y-auto flex-1">
              {/* Profile Card */}
              <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="w-14 h-14 rounded-full bg-sky-600 text-white font-extrabold text-lg flex items-center justify-center shrink-0 shadow-sm">
                  {viewingCustomer.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">{viewingCustomer.name}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                      viewingCustomer.status === 'ACTIVE'
                        ? 'bg-emerald-50 text-emerald-700'
                        : viewingCustomer.status === 'SUSPENDED'
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {viewingCustomer.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">UID: {viewingCustomer.firebase_uid}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Customer registered on {new Date(viewingCustomer.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
              </div>

              {/* Contact and Addresses */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-white rounded-xl border border-slate-200">
                  <p className="text-xs font-bold uppercase text-slate-400 mb-2">Contact Details</p>
                  <p className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-400" />
                    {viewingCustomer.email}
                  </p>
                  <p className="text-sm text-slate-600 flex items-center gap-2 mt-1.5">
                    <Phone className="w-4 h-4 text-slate-400" />
                    {viewingCustomer.phone || 'No phone recorded'}
                  </p>
                </div>

                <div className="p-4 bg-white rounded-xl border border-slate-200">
                  <p className="text-xs font-bold uppercase text-slate-400 mb-2">Saved Addresses</p>
                  {viewingCustomer.addresses && viewingCustomer.addresses.length > 0 ? (
                    <div className="text-xs text-slate-600 space-y-1">
                      <p className="font-semibold text-slate-800">{viewingCustomer.addresses[0].address_line_1}</p>
                      <p>{viewingCustomer.addresses[0].city}, {viewingCustomer.addresses[0].state} - {viewingCustomer.addresses[0].pincode}</p>
                      <AddressMapCard
                        addressText={`${viewingCustomer.addresses[0].address_line_1}, ${viewingCustomer.addresses[0].city}, ${viewingCustomer.addresses[0].state}, ${viewingCustomer.addresses[0].pincode}`}
                        fallbackText={`${viewingCustomer.addresses[0].city}, ${viewingCustomer.addresses[0].state}, ${viewingCustomer.addresses[0].pincode}`}
                        latitude={viewingCustomer.addresses[0].latitude}
                        longitude={viewingCustomer.addresses[0].longitude}
                        title="Customer Address Map"
                        height={145}
                      />
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">No delivery addresses saved yet.</p>
                  )}
                </div>
              </div>

              {/* Recent Orders */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Recent Purchases & Orders ({viewingCustomer.orders?.length || 0})
                </p>
                {viewingCustomer.orders && viewingCustomer.orders.length > 0 ? (
                  <div className="space-y-2">
                    {viewingCustomer.orders.map((o) => (
                      <div key={o.id} className="p-3 bg-slate-50 rounded-xl text-xs flex justify-between items-center border border-slate-100">
                        <div>
                          <p className="font-bold text-slate-900 font-mono">#{o.order_number}</p>
                          <p className="text-slate-400 text-[11px] mt-0.5">
                            {new Date(o.created_at).toLocaleDateString()} • {o.items?.length || 0} Products
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-slate-900">₹{parseFloat(String(o.total_amount)).toLocaleString('en-IN')}</p>
                          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                            {o.order_status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic bg-slate-50 p-3 rounded-xl">No past orders placed.</p>
                )}
              </div>

              {/* Service Bookings */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Doorstep Service Bookings ({viewingCustomer.service_bookings?.length || 0})
                </p>
                {viewingCustomer.service_bookings && viewingCustomer.service_bookings.length > 0 ? (
                  <div className="space-y-2">
                    {viewingCustomer.service_bookings.map((s) => (
                      <div key={s.id} className="p-3 bg-slate-50 rounded-xl text-xs flex justify-between items-center border border-slate-100">
                        <div>
                          <p className="font-semibold text-slate-800">
                            Service Visit on {s.preferred_date} ({s.preferred_time})
                          </p>
                          <p className="text-slate-500 text-[11px] mt-0.5">{s.description || 'Routine filter check & inspection'}</p>
                        </div>
                        <span className="font-bold text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                          {s.status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic bg-slate-50 p-3 rounded-xl">No service bookings filed.</p>
                )}
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                onClick={() => {
                  const c = viewingCustomer;
                  setViewingCustomer(null);
                  handleOpenEdit(c);
                }}
                className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl shadow-xs"
              >
                Edit Customer →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* ADD / EDIT CUSTOMER MODAL (edit/id)                             */}
      {/* ============================================================== */}
      {(isAddModalOpen || editingCustomer) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h4 className="font-bold text-slate-900">
                {editingCustomer ? `Edit Customer: ${editingCustomer.name}` : 'Add New Customer Account'}
              </h4>
              <button
                onClick={() => {
                  setIsAddModalOpen(false);
                  setEditingCustomer(null);
                }}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveCustomer} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Customer Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Sharma"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. rahul.sharma@gmail.com"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="e.g. +91 9876543210"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Account Status
                </label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
                >
                  <option value="ACTIVE">ACTIVE (Full Portal & Checkout Access)</option>
                  <option value="SUSPENDED">SUSPENDED (Restricted)</option>
                  <option value="INACTIVE">INACTIVE (Deactivated)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setEditingCustomer(null);
                  }}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingCustomer ? 'Save Customer Changes' : 'Create Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
