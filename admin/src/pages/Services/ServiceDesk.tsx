import React, { useState, useEffect } from 'react';
import { Wrench, UserCheck, Calendar, Phone, MapPin, CheckCircle } from 'lucide-react';
import api from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';

interface ServiceBooking {
  id: number;
  preferred_date: string;
  preferred_time: string;
  description: string;
  status: string;
  created_at: string;
  user?: {
    name: string;
    email: string;
    phone: string;
  };
  service_type?: {
    name: string;
    base_price: number | string;
  };
  service_address?: {
    address_line_1: string;
    city: string;
    state: string;
    pincode: string;
  };
  assignment?: {
    technician_name: string;
    technician_phone: string;
  };
}

export const ServiceDesk: React.FC = () => {
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Technician Assignment Modal
  const [selectedBooking, setSelectedBooking] = useState<ServiceBooking | null>(null);
  const [techName, setTechName] = useState('');
  const [techPhone, setTechPhone] = useState('');
  const [submittingTech, setSubmittingTech] = useState(false);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (statusFilter !== 'ALL') params.status = statusFilter;

      const res = await api.get('/services/admin/bookings', { params });
      if (res.data?.success) {
        setBookings(res.data.data);
      }
    } catch (e) {
      console.warn('Failed loading service bookings', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const handleStatusChange = async (bookingId: number, newStatus: string) => {
    try {
      await api.patch(`/services/admin/bookings/${bookingId}/status`, {
        status: newStatus,
        remarks: `Status transitioned to ${newStatus} by admin desk.`
      });
      fetchBookings();
    } catch (err: any) {
      alert(err.message || 'Failed updating status');
    }
  };

  const handleAssignTechnician = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking || !techName.trim() || !techPhone.trim()) return;

    setSubmittingTech(true);
    try {
      await api.post(`/services/admin/bookings/${selectedBooking.id}/assign`, {
        technician_name: techName.trim(),
        technician_phone: techPhone.trim()
      });
      setSelectedBooking(null);
      setTechName('');
      setTechPhone('');
      fetchBookings();
      alert('Technician assigned and customer notified!');
    } catch (err: any) {
      alert(err.message || 'Failed assigning technician');
    } finally {
      setSubmittingTech(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Technical Service & Field Support Desk</h3>
          <p className="text-xs text-slate-500">Dispatch technicians, approve service bookings, and track maintenance</p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700"
        >
          <option value="ALL">All Statuses</option>
          <option value="REQUESTED">REQUESTED</option>
          <option value="APPROVED">APPROVED</option>
          <option value="ASSIGNED">ASSIGNED</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left text-sm text-slate-700">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-6 py-3.5">Booking ID & Service</th>
              <th className="px-6 py-3.5">Customer</th>
              <th className="px-6 py-3.5">Preferred Slot</th>
              <th className="px-6 py-3.5">Assigned Technician</th>
              <th className="px-6 py-3.5">Status</th>
              <th className="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr><td colSpan={6} className="text-center py-12">Loading service bookings...</td></tr>
            ) : bookings.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-slate-500">No service bookings found.</td></tr>
            ) : (
              bookings.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900">#SRV-{b.id}</p>
                    <p className="text-xs font-semibold text-sky-600 mt-0.5">{b.service_type?.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5 max-w-xs truncate">{b.description}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-800">{b.user?.name}</p>
                    <p className="text-xs text-slate-500">{b.user?.phone}</p>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5 font-medium text-slate-800">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{b.preferred_date}</span>
                    </div>
                    <span className="text-slate-400">{b.preferred_time}</span>
                  </td>
                  <td className="px-6 py-4">
                    {b.assignment ? (
                      <div>
                        <p className="text-xs font-bold text-slate-800">{b.assignment.technician_name}</p>
                        <p className="text-xs text-slate-500">{b.assignment.technician_phone}</p>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setSelectedBooking(b);
                          setTechName('');
                          setTechPhone('');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded-lg text-xs font-semibold hover:bg-purple-100"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Assign Tech</span>
                      </button>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <select
                      value={b.status}
                      onChange={(e) => handleStatusChange(b.id, e.target.value)}
                      className="px-2 py-1 bg-slate-50 border border-slate-300 rounded text-xs font-semibold text-slate-700"
                    >
                      <option value="REQUESTED">REQUESTED</option>
                      <option value="APPROVED">APPROVED</option>
                      <option value="ASSIGNED">ASSIGNED</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Technician Assignment Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Assign Field Technician</h3>
            <p className="text-xs text-slate-500 mb-4">
              Booking #SRV-{selectedBooking.id} ({selectedBooking.service_type?.name})
            </p>

            <form onSubmit={handleAssignTechnician} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Technician Full Name *</label>
                <input
                  type="text"
                  required
                  value={techName}
                  onChange={(e) => setTechName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  placeholder="e.g. Ramesh Verma"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Technician Mobile Number *</label>
                <input
                  type="tel"
                  required
                  value={techPhone}
                  onChange={(e) => setTechPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  placeholder="+91 9876543210"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 text-sm font-semibold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingTech}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold rounded-lg shadow-sm"
                >
                  {submittingTech ? 'Assigning...' : 'Confirm Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
