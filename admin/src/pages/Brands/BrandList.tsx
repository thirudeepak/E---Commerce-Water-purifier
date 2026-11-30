import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Award, Edit, Eye, CheckCircle, XCircle, Search, Package, Calendar } from 'lucide-react';
import api from '../../services/api';
import { ImageUploader } from '../../components/ImageUploader';
import { Pagination } from '../../components/Pagination';

interface Brand {
  id: number;
  name: string;
  description?: string;
  logo_url?: string;
  status: 'ACTIVE' | 'INACTIVE';
  product_count?: number;
  created_at?: string;
  products?: Array<{ id: number; name: string; sku: string; retail_price: number | string }>;
}

export const BrandList: React.FC = () => {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(15);

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [viewingBrand, setViewingBrand] = useState<Brand | null>(null);
  const [viewLoading, setViewLoading] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [logoUrlInput, setLogoUrlInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchBrands = async () => {
    setLoading(true);
    try {
      const res = await api.get('/brands', { params: { all: true } });
      if (res.data?.success) {
        setBrands(res.data.data);
      }
    } catch (e) {
      console.warn('Failed to load brands', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleOpenView = async (b: Brand) => {
    setViewingBrand(b);
    setViewLoading(true);
    try {
      const res = await api.get(`/brands/${b.id}`);
      if (res.data?.success && res.data.data) {
        setViewingBrand(res.data.data);
      }
    } catch (e) {
      console.warn('Error fetching brand details', e);
    } finally {
      setViewLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingBrand(null);
    setName('');
    setDescription('');
    setStatus('ACTIVE');
    setSelectedFile(null);
    setLogoUrlInput('');
    setIsModalOpen(true);
  };

  const openEditModal = (brand: Brand) => {
    setEditingBrand(brand);
    setName(brand.name);
    setDescription(brand.description || '');
    setStatus(brand.status);
    setSelectedFile(null);
    setLogoUrlInput(brand.logo_url || '');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Brand name is required.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('description', description.trim());
      formData.append('status', status);

      if (selectedFile) {
        formData.append('logo', selectedFile);
      } else if (logoUrlInput.trim()) {
        formData.append('logo_url', logoUrlInput.trim());
      }

      if (editingBrand) {
        await api.put(`/brands/${editingBrand.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert(`Brand "${name}" updated successfully.`);
      } else {
        await api.post('/brands', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert(`Brand "${name}" created successfully.`);
      }

      setIsModalOpen(false);
      fetchBrands();
    } catch (err: any) {
      alert(err.message || 'Operation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (brand: Brand) => {
    const newStatus = brand.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await api.put(`/brands/${brand.id}`, { status: newStatus });
      setBrands((prev) =>
        prev.map((b) => (b.id === brand.id ? { ...b, status: newStatus } : b))
      );
    } catch (err: any) {
      alert(err.message || 'Failed updating brand status.');
    }
  };

  const handleDelete = async (brand: Brand) => {
    if (
      !window.confirm(
        `Are you sure you want to remove brand "${brand.name}"? If products reference it, it will be safely deactivated.`
      )
    ) {
      return;
    }

    try {
      const res = await api.delete(`/brands/${brand.id}`);
      alert(res.data?.message || 'Brand deleted successfully.');
      fetchBrands();
    } catch (err: any) {
      alert(err.message || 'Failed removing brand.');
    }
  };

  const filteredBrands = brands.filter((brand) => {
    const matchesSearch =
      brand.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (brand.description && brand.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = filterStatus === 'ALL' || brand.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filteredBrands.length / itemsPerPage));
  const paginatedBrands = filteredBrands.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900 tracking-tight">
            Brand Partners Directory ({brands.length})
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Manage certified water purification OEM manufacturers, technology partners & spares vendors
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Brand</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search brands by name or keyword..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-1.5 self-stretch sm:self-auto">
          {(['ALL', 'ACTIVE', 'INACTIVE'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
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

      {/* Brands Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3.5">Brand</th>
                <th className="px-6 py-3.5">Description</th>
                <th className="px-6 py-3.5">Catalog Products</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-slate-400">
                    Loading brand partners...
                  </td>
                </tr>
              ) : filteredBrands.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12">
                    <Award className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-slate-500 font-medium text-sm">No brands found</p>
                    <p className="text-xs text-slate-400">Try adjusting your search or add a new brand partner.</p>
                  </td>
                </tr>
              ) : (
                paginatedBrands.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden p-1">
                          {b.logo_url ? (
                            <img src={b.logo_url} alt={b.name} className="w-full h-full object-contain" />
                          ) : (
                            <Award className="w-5 h-5 text-sky-600" />
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{b.name}</p>
                          <p className="text-xs text-slate-400">ID #{b.id}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 max-w-xs text-xs text-slate-600 line-clamp-2">
                      {b.description || <span className="text-slate-400 italic">No description provided</span>}
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-100">
                        {b.product_count ?? 0} Products
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleStatus(b)}
                        title="Click to toggle status"
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-transform active:scale-95 ${
                          b.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                        }`}
                      >
                        {b.status === 'ACTIVE' ? (
                          <>
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>ACTIVE</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" />
                            <span>INACTIVE</span>
                          </>
                        )}
                      </button>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5 justify-end">
                        {/* View/ID */}
                        <button
                          onClick={() => handleOpenView(b)}
                          className="p-1.5 text-slate-500 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
                          title="View Brand Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* Edit/ID */}
                        <button
                          onClick={() => openEditModal(b)}
                          className="p-1.5 text-slate-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                          title="Edit Brand"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => handleDelete(b)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Remove Brand"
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
          totalItems={filteredBrands.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onLimitChange={setItemsPerPage}
        />
      </div>

      {/* ============================================================== */}
      {/* VIEW BRAND MODAL (view/id)                                     */}
      {/* ============================================================== */}
      {viewingBrand && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-indigo-100 text-indigo-800">
                  ID #{viewingBrand.id}
                </span>
                <h4 className="font-bold text-slate-900">Brand Partner Details</h4>
              </div>
              <button
                onClick={() => setViewingBrand(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center p-2 shrink-0">
                  {viewingBrand.logo_url ? (
                    <img src={viewingBrand.logo_url} alt={viewingBrand.name} className="w-full h-full object-contain" />
                  ) : (
                    <Award className="w-8 h-8 text-sky-600" />
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900">{viewingBrand.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                      viewingBrand.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {viewingBrand.status}
                    </span>
                    <span className="text-xs text-slate-400">
                      {viewingBrand.product_count ?? (viewingBrand.products?.length || 0)} Linked Products
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Brand Description</p>
                <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {viewingBrand.description || 'No description provided for this brand partner.'}
                </p>
              </div>

              {/* Linked Products Preview */}
              {viewingBrand.products && viewingBrand.products.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Catalog Purifiers & Spares ({viewingBrand.products.length})
                  </p>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {viewingBrand.products.map((p) => (
                      <div key={p.id} className="p-2 bg-slate-50 rounded-lg text-xs flex justify-between items-center">
                        <span className="font-semibold text-slate-800">{p.name}</span>
                        <span className="font-bold text-slate-900">₹{parseFloat(String(p.retail_price)).toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                onClick={() => {
                  const b = viewingBrand;
                  setViewingBrand(null);
                  openEditModal(b);
                }}
                className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl shadow-xs"
              >
                Edit Brand →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* ADD / EDIT BRAND MODAL (edit/id)                               */}
      {/* ============================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h4 className="font-bold text-slate-900">
                {editingBrand ? `Edit Brand: ${editingBrand.name}` : 'Create New Brand Partner'}
              </h4>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Brand Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kent, Aquaguard, Pureit, Livpure"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Brief summary of warranty, manufacturing standards or brand identity..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'ACTIVE' | 'INACTIVE')}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
                >
                  <option value="ACTIVE">ACTIVE (Visible in Store)</option>
                  <option value="INACTIVE">INACTIVE (Hidden)</option>
                </select>
              </div>

              <div className="pt-2">
                <ImageUploader
                  label="Brand Logo"
                  currentUrl={editingBrand?.logo_url}
                  onFileSelect={setSelectedFile}
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingBrand ? 'Save Changes' : 'Create Brand'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
