import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Building2, Phone, Mail, MapPin, FileText } from 'lucide-react';
import api from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { Pagination } from '../../components/Pagination';
import { AddressMapCard } from '../../components/AddressMapCard';

interface Dealer {
  id: number;
  business_name: string;
  owner_name: string;
  gst_number?: string;
  business_phone: string;
  business_email: string;
  business_address: string;
  city: string;
  state: string;
  pincode: string;
  approval_status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  rejection_reason?: string;
  created_at: string;
  user?: {
    name: string;
    email: string;
    phone: string;
  };
}

export const DealerList: React.FC = () => {
  const [dealers, setDealers] = useState<Dealer[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [processingId, setProcessingId] = useState<number | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(15);

  const fetchDealers = async () => {
    setLoading(true);
    try {
      const params: any = {
        page: currentPage,
        limit: itemsPerPage
      };
      if (filterStatus !== 'ALL') params.status = filterStatus;

      const res = await api.get('/admin/dealers', { params });
      if (res.data?.success) {
        setDealers(res.data.data);
        if (res.data.pagination) {
          setTotalPages(res.data.pagination.totalPages || 1);
          setTotalItems(res.data.pagination.total || res.data.data.length);
        }
      }
    } catch (e) {
      console.warn('Error fetching dealers', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDealers();
  }, [filterStatus, currentPage, itemsPerPage]);

  const handleApprove = async (id: number, name: string) => {
    if (!window.confirm(`Are you sure you want to approve "${name}" as an Authorized Dealer? This will immediately unlock wholesale pricing for their account.`)) {
      return;
    }

    setProcessingId(id);
    try {
      const res = await api.patch(`/admin/dealers/${id}/approve`);
      alert(res.data?.message || 'Dealer approved successfully.');
      fetchDealers();
    } catch (err: any) {
      alert(err.message || 'Failed to approve dealer.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id: number, name: string) => {
    const reason = window.prompt(`Enter rejection reason for "${name}":`, 'Incomplete or unverified business tax information.');
    if (!reason) return;

    setProcessingId(id);
    try {
      const res = await api.patch(`/admin/dealers/${id}/reject`, { reason });
      alert(res.data?.message || 'Dealer application rejected.');
      fetchDealers();
    } catch (err: any) {
      alert(err.message || 'Failed to reject dealer.');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Dealer Verification Desk</h3>
          <p className="text-xs text-slate-500">Review business registration, GST numbers, and grant wholesale ordering privileges</p>
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200">
          {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                filterStatus === st
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Dealer Cards Grid */}
      {loading ? (
        <div className="text-center py-16 text-slate-500">Loading dealer applications...</div>
      ) : dealers.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200 text-slate-500">
          No dealer records found matching filter "{filterStatus}".
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {dealers.map((d) => (
            <div
              key={d.id}
              className={`bg-white rounded-2xl p-6 border transition-all shadow-sm ${
                d.approval_status === 'PENDING'
                  ? 'border-amber-300 ring-2 ring-amber-50'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-purple-600" />
                    <h4 className="text-base font-bold text-slate-900">{d.business_name}</h4>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">Proprietor: {d.owner_name}</p>
                </div>
                <StatusBadge status={d.approval_status} />
              </div>

              {/* Business Credentials Details */}
              <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="font-semibold text-slate-800">GSTIN:</span>
                  <span className="font-mono">{d.gst_number || 'Not Provided'}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{d.business_phone}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{d.business_email}</span>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span>{d.business_address}, {d.city}, {d.state} - {d.pincode}</span>
                </div>

                {d.business_address && (
                  <AddressMapCard
                    addressText={`${d.business_address}, ${d.city}, ${d.state}, ${d.pincode}`}
                    fallbackText={`${d.city}, ${d.state}, ${d.pincode}`}
                    title="Dealer Business Location"
                    height={145}
                  />
                )}

                {d.rejection_reason && (
                  <div className="mt-2 p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg">
                    <span className="font-semibold">Rejection Reason:</span> {d.rejection_reason}
                  </div>
                )}
              </div>

              {/* Admin Actions */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                {d.approval_status === 'PENDING' && (
                  <>
                    <button
                      onClick={() => handleReject(d.id, d.business_name)}
                      disabled={processingId === d.id}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold rounded-lg transition-colors border border-rose-200"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject</span>
                    </button>

                    <button
                      onClick={() => handleApprove(d.id, d.business_name)}
                      disabled={processingId === d.id}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>{processingId === d.id ? 'Approving...' : 'Approve Dealer'}</span>
                    </button>
                  </>
                )}

                {d.approval_status === 'APPROVED' && (
                  <button
                    onClick={() => handleReject(d.id, d.business_name)}
                    disabled={processingId === d.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <span>Revoke / Suspend Dealer</span>
                  </button>
                )}

                {d.approval_status === 'REJECTED' && (
                  <button
                    onClick={() => handleApprove(d.id, d.business_name)}
                    disabled={processingId === d.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                  >
                    <span>Re-Approve Application</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Integrated Pagination Component */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onLimitChange={setItemsPerPage}
        />
      </div>
    </div>
  );
};
