import React, { useState, useEffect } from 'react';
import { ShoppingCart, Eye, Edit, Filter, CheckCircle, Truck, PackageCheck, Printer, X, MapPin, User, Calendar, CreditCard } from 'lucide-react';
import api from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { Pagination } from '../../components/Pagination';

interface OrderItem {
  id: number;
  product_name: string;
  product_sku: string;
  unit_price: number | string;
  quantity: number;
  subtotal: number | string;
}

interface OrderHistory {
  id: number;
  old_status: string | null;
  new_status: string;
  remarks: string | null;
  created_at: string;
}

interface OrderAddress {
  id: number;
  full_name: string;
  phone: string;
  address_line_1: string;
  city: string;
  state: string;
  pincode: string;
}

interface OrderPayment {
  id: number;
  provider: string;
  status: string;
  razorpay_payment_id?: string;
  amount: number | string;
}

interface Order {
  id: number;
  order_number: string;
  order_type: 'CUSTOMER' | 'DEALER';
  total_amount: number | string;
  subtotal?: number | string;
  delivery_charge?: number | string;
  discount_amount?: number | string;
  order_status: string;
  payment_status: string;
  notes?: string;
  created_at: string;
  user?: {
    id: number;
    name: string;
    email: string;
    phone?: string;
  };
  shipping_address?: OrderAddress;
  items?: OrderItem[];
  payments?: OrderPayment[];
  status_history?: OrderHistory[];
}

export const OrderList: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterType, setFilterType] = useState('ALL');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(15);

  // Modals state
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Edit form state
  const [editStatus, setEditStatus] = useState('PENDING');
  const [editPaymentStatus, setEditPaymentStatus] = useState('PENDING');
  const [editNotes, setEditNotes] = useState('');
  const [editRemarks, setEditRemarks] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params: any = {
        page: currentPage,
        limit: itemsPerPage
      };
      if (filterStatus !== 'ALL') params.order_status = filterStatus;
      if (filterType !== 'ALL') params.order_type = filterType;

      const res = await api.get('/orders/admin/all', { params });
      if (res.data?.success) {
        setOrders(res.data.data);
        if (res.data.pagination) {
          setTotalPages(res.data.pagination.totalPages || 1);
          setTotalItems(res.data.pagination.total || res.data.data.length);
        }
      }
    } catch (e) {
      console.warn('Failed to load orders', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [filterStatus, filterType, currentPage, itemsPerPage]);

  const handleOpenView = async (order: Order) => {
    setViewingOrder(order);
    setViewLoading(true);
    try {
      const res = await api.get(`/orders/${order.id}`);
      if (res.data?.success && res.data.data) {
        setViewingOrder(res.data.data);
      }
    } catch (e) {
      console.warn('Failed to fetch order details', e);
    } finally {
      setViewLoading(false);
    }
  };

  const handleOpenEdit = (order: Order) => {
    setEditingOrder(order);
    setEditStatus(order.order_status);
    setEditPaymentStatus(order.payment_status);
    setEditNotes(order.notes || '');
    setEditRemarks('');
  };

  const handleSaveOrderEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;

    setSubmitting(true);
    try {
      await api.put(`/orders/admin/${editingOrder.id}`, {
        order_status: editStatus,
        payment_status: editPaymentStatus,
        notes: editNotes.trim() || null,
        remarks: editRemarks.trim() || `Status updated to ${editStatus} by administrator`
      });

      alert(`Order #${editingOrder.order_number} updated successfully.`);
      setEditingOrder(null);
      fetchOrders();
    } catch (err: any) {
      alert(err.message || 'Failed updating order.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900 tracking-tight">
            Order & Fulfillment Desk ({orders.length})
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Track customer purchases, wholesale dealer orders, inspect receipts, and manage shipment status
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700"
          >
            <option value="ALL">All Order Types</option>
            <option value="CUSTOMER">Retail Customers</option>
            <option value="DEALER">Wholesale Dealers</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">PENDING</option>
            <option value="CONFIRMED">CONFIRMED</option>
            <option value="PROCESSING">PROCESSING</option>
            <option value="SHIPPED">SHIPPED</option>
            <option value="DELIVERED">DELIVERED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3.5">Order Number</th>
                <th className="px-6 py-3.5">Customer / Dealer</th>
                <th className="px-6 py-3.5">Type</th>
                <th className="px-6 py-3.5">Items</th>
                <th className="px-6 py-3.5">Total Amount</th>
                <th className="px-6 py-3.5">Payment</th>
                <th className="px-6 py-3.5">Fulfillment</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr><td colSpan={8} className="text-center py-12 text-slate-500">Loading orders...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-slate-500">No orders found matching criteria.</td></tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-slate-900">
                      #{o.order_number}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">{o.user?.name || 'User'}</p>
                      <p className="text-xs text-slate-400">{o.user?.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        o.order_type === 'DEALER' ? 'bg-purple-100 text-purple-700' : 'bg-sky-100 text-sky-700'
                      }`}>
                        {o.order_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-600">
                      {o.items?.length || 0} Products
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900">
                      ₹{parseFloat(String(o.total_amount)).toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={o.payment_status} />
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={o.order_status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5 justify-end">
                        {/* View/ID */}
                        <button
                          onClick={() => handleOpenView(o)}
                          className="p-1.5 text-slate-500 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
                          title="View Order Details & Invoice"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* Edit/ID */}
                        <button
                          onClick={() => handleOpenEdit(o)}
                          className="p-1.5 text-slate-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                          title="Edit Order Status & Tracking"
                        >
                          <Edit className="w-4 h-4" />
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
      {/* VIEW ORDER MODAL (view/id)                                     */}
      {/* ============================================================== */}
      {viewingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-sky-100 text-sky-800 font-mono">
                  #{viewingOrder.order_number}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                  viewingOrder.order_type === 'DEALER' ? 'bg-purple-100 text-purple-700' : 'bg-sky-100 text-sky-700'
                }`}>
                  {viewingOrder.order_type}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Receipt</span>
                </button>
                <button
                  onClick={() => setViewingOrder(null)}
                  className="text-slate-400 hover:text-slate-600 p-1"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6 overflow-y-auto flex-1">
              {/* Order Status & Financial Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-xs font-bold uppercase text-slate-400 mb-1">Order Status</p>
                  <p className="text-base font-extrabold text-slate-900">{viewingOrder.order_status}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Placed {new Date(viewingOrder.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-xs font-bold uppercase text-slate-400 mb-1">Payment Status</p>
                  <p className="text-base font-extrabold text-emerald-700">{viewingOrder.payment_status}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Via {viewingOrder.payments?.[0]?.provider || 'Razorpay / Prepaid'}
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-xs font-bold uppercase text-slate-400 mb-1">Total Bill Amount</p>
                  <p className="text-xl font-black text-slate-900">
                    ₹{parseFloat(String(viewingOrder.total_amount)).toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">Inclusive of all taxes</p>
                </div>
              </div>

              {/* Customer & Shipping Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-white rounded-xl border border-slate-200">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-400 mb-2">
                    <User className="w-3.5 h-3.5" />
                    <span>Customer Details</span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">{viewingOrder.user?.name || 'Customer'}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{viewingOrder.user?.email}</p>
                  {viewingOrder.user?.phone && (
                    <p className="text-xs text-slate-600 mt-0.5">Phone: {viewingOrder.user.phone}</p>
                  )}
                </div>

                <div className="p-4 bg-white rounded-xl border border-slate-200">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-400 mb-2">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Shipping Address</span>
                  </div>
                  {viewingOrder.shipping_address ? (
                    <div className="text-xs text-slate-700 space-y-0.5">
                      <p className="font-semibold text-slate-900">{viewingOrder.shipping_address.full_name} ({viewingOrder.shipping_address.phone})</p>
                      <p>{viewingOrder.shipping_address.address_line_1}</p>
                      <p>{viewingOrder.shipping_address.city}, {viewingOrder.shipping_address.state} - {viewingOrder.shipping_address.pincode}</p>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">Standard registered delivery address</p>
                  )}
                </div>
              </div>

              {/* Ordered Products Table */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Items Purchased ({viewingOrder.items?.length || 0})
                </p>
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-50 border-b border-slate-200 font-semibold uppercase text-slate-500">
                      <tr>
                        <th className="px-4 py-2.5">Product SKU & Title</th>
                        <th className="px-4 py-2.5">Unit Price</th>
                        <th className="px-4 py-2.5 text-center">Qty</th>
                        <th className="px-4 py-2.5 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {viewingOrder.items?.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/50">
                          <td className="px-4 py-2.5">
                            <p className="font-bold text-slate-900">{item.product_name}</p>
                            <p className="text-[11px] text-slate-400 font-mono">SKU: {item.product_sku}</p>
                          </td>
                          <td className="px-4 py-2.5">
                            ₹{parseFloat(String(item.unit_price)).toLocaleString('en-IN')}
                          </td>
                          <td className="px-4 py-2.5 text-center font-bold">
                            {item.quantity}
                          </td>
                          <td className="px-4 py-2.5 text-right font-bold text-slate-900">
                            ₹{parseFloat(String(item.subtotal)).toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Status History Timeline */}
              {viewingOrder.status_history && viewingOrder.status_history.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Fulfillment Progress Log
                  </p>
                  <div className="space-y-2">
                    {viewingOrder.status_history.map((h) => (
                      <div key={h.id} className="p-3 bg-slate-50 rounded-xl text-xs flex justify-between items-center border border-slate-100">
                        <div>
                          <p className="font-semibold text-slate-800">{h.remarks || `Status transitioned to ${h.new_status}`}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">{new Date(h.created_at).toLocaleString()}</p>
                        </div>
                        <span className="font-bold text-[11px] text-sky-700 bg-sky-50 px-2 py-0.5 rounded">
                          {h.new_status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                onClick={() => {
                  const o = viewingOrder;
                  setViewingOrder(null);
                  handleOpenEdit(o);
                }}
                className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl shadow-xs"
              >
                Edit Order Status →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* EDIT ORDER MODAL (edit/id)                                     */}
      {/* ============================================================== */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h4 className="font-bold text-slate-900">
                Update Order #{editingOrder.order_number}
              </h4>
              <button
                onClick={() => setEditingOrder(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveOrderEdit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Fulfillment Status *
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
                >
                  <option value="PENDING">PENDING (Awaiting confirmation)</option>
                  <option value="CONFIRMED">CONFIRMED (Ready for packing)</option>
                  <option value="PROCESSING">PROCESSING (Technician / warehouse assigned)</option>
                  <option value="SHIPPED">SHIPPED (In transit)</option>
                  <option value="DELIVERED">DELIVERED (Doorstep fulfilled)</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Payment Status *
                </label>
                <select
                  value={editPaymentStatus}
                  onChange={(e) => setEditPaymentStatus(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="PAID">PAID (Settled)</option>
                  <option value="FAILED">FAILED</option>
                  <option value="REFUNDED">REFUNDED</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Tracking Number / Delivery Notes
                </label>
                <input
                  type="text"
                  placeholder="e.g. BlueDart AWB #94829103 or Technician Note"
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Status Change Remarks
                </label>
                <textarea
                  rows={2}
                  placeholder="Reason or dispatch notes logged to customer history..."
                  value={editRemarks}
                  onChange={(e) => setEditRemarks(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Updating...' : 'Save Order Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
