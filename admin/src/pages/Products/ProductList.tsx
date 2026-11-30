import React, { useState, useEffect } from 'react';
import { Plus, Search, Trash2, Edit, Eye, X, Filter, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { ImageUploader } from '../../components/ImageUploader';
import { Pagination } from '../../components/Pagination';

interface Product {
  id: number;
  sku: string;
  name: string;
  retail_price: number | string;
  dealer_price?: number | string;
  stock_quantity: number;
  status: string;
  image_url?: string;
  description?: string;
  technology?: string;
  category_id?: number;
  brand_id?: number;
  category?: { id?: number; name: string };
  brand?: { id?: number; name: string };
  created_at?: string;
}

interface Category {
  id: number;
  name: string;
}

interface Brand {
  id: number;
  name: string;
}

export const ProductList: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(15);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category_id: '',
    brand_id: '',
    retail_price: '',
    dealer_price: '',
    stock_quantity: '25',
    status: 'ACTIVE',
    description: '',
    technology: 'RO + UV + UF'
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Fetch initial categories and brands once
  useEffect(() => {
    async function loadMetadata() {
      try {
        const [catRes, brandRes] = await Promise.all([
          api.get('/categories'),
          api.get('/brands', { params: { all: true } })
        ]);
        if (catRes.data?.success) setCategories(catRes.data.data);
        if (brandRes.data?.success) setBrands(brandRes.data.data);
      } catch (e) {
        console.warn('Failed loading metadata', e);
      }
    }
    loadMetadata();
  }, []);

  const fetchCatalog = async () => {
    setLoading(true);
    try {
      const params: any = {
        page: currentPage,
        limit: itemsPerPage
      };
      if (search.trim()) params.search = search.trim();
      if (selectedCategory) params.category_id = selectedCategory;
      if (selectedBrand) params.brand_id = selectedBrand;
      if (selectedStatus !== 'ALL') params.status = selectedStatus;

      const res = await api.get('/products', { params });
      if (res.data?.success) {
        setProducts(res.data.data);
        if (res.data.pagination) {
          setTotalPages(res.data.pagination.totalPages || 1);
          setTotalItems(res.data.pagination.total || res.data.data.length);
        }
      }
    } catch (e) {
      console.warn('Error fetching catalog', e);
    } finally {
      setLoading(false);
    }
  };

  // Debounced search & filter trigger (resets to page 1)
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCatalog();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, selectedCategory, selectedBrand, selectedStatus, currentPage, itemsPerPage]);

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setSelectedBrand('');
    setSelectedStatus('ALL');
    setCurrentPage(1);
  };

  const openAddModal = () => {
    setFormData({
      name: '',
      sku: `SKU-${Date.now().toString().slice(-6)}`,
      category_id: categories[0]?.id ? String(categories[0].id) : '',
      brand_id: brands[0]?.id ? String(brands[0].id) : '',
      retail_price: '',
      dealer_price: '',
      stock_quantity: '25',
      status: 'ACTIVE',
      description: '',
      technology: 'RO + UV + UF + Mineralizer'
    });
    setSelectedFile(null);
    setIsAddModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      sku: product.sku,
      category_id: product.category_id ? String(product.category_id) : product.category?.id ? String(product.category.id) : '',
      brand_id: product.brand_id ? String(product.brand_id) : product.brand?.id ? String(product.brand.id) : '',
      retail_price: String(product.retail_price),
      dealer_price: product.dealer_price ? String(product.dealer_price) : '',
      stock_quantity: String(product.stock_quantity),
      status: product.status,
      description: product.description || '',
      technology: product.technology || 'RO + UV + UF'
    });
    setSelectedFile(null);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.retail_price) {
      alert('Product name and Retail Price are required.');
      return;
    }

    setSubmitting(true);
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([k, v]) => {
        if (v !== '') data.append(k, v);
      });
      if (selectedFile) {
        data.append('image', selectedFile);
      }

      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert(`Product "${formData.name}" updated successfully.`);
        setEditingProduct(null);
      } else {
        await api.post('/products', data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert(`Product "${formData.name}" created successfully.`);
        setIsAddModalOpen(false);
      }

      fetchCatalog();
    } catch (err: any) {
      alert(err.message || 'Failed saving product.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to remove this product? It will be safely archived.')) {
      return;
    }

    try {
      await api.delete(`/products/${id}`);
      alert('Product removed.');
      fetchCatalog();
    } catch (e: any) {
      alert(e.message || 'Failed to delete product.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900 tracking-tight">
            Product Inventory Catalog ({totalItems} SKUs)
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Search, filter by brand/category, inspect specs, and update retail & wholesale pricing
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filter and Real-Time Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-center">
          {/* Realtime Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search products by title, SKU, technology, or specs..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-9 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-none transition-colors"
            />
            {search.length > 0 && (
              <button
                onClick={() => {
                  setSearch('');
                  setCurrentPage(1);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                title="Clear Search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full md:w-48 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Brand Dropdown */}
          <select
            value={selectedBrand}
            onChange={(e) => {
              setSelectedBrand(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full md:w-44 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
          >
            <option value="">All Brands</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          {/* Status Dropdown */}
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full md:w-36 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="OUT_OF_STOCK">OUT_OF_STOCK</option>
            <option value="INACTIVE">INACTIVE</option>
          </select>

          {(search || selectedCategory || selectedBrand || selectedStatus !== 'ALL') && (
            <button
              onClick={handleResetFilters}
              className="px-3 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap"
              title="Reset all filters"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3.5">Product</th>
                <th className="px-6 py-3.5">Category / Brand</th>
                <th className="px-6 py-3.5">Retail Price</th>
                <th className="px-6 py-3.5">Dealer Wholesale</th>
                <th className="px-6 py-3.5">Stock</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-500">
                    Loading products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-500">
                    No products found matching your search.
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <img
                        src={p.image_url || 'https://via.placeholder.com/80'}
                        alt={p.name}
                        className="w-12 h-12 rounded-lg object-cover bg-slate-100 border border-slate-200 shrink-0"
                      />
                      <div>
                        <p className="font-semibold text-slate-900 leading-tight">{p.name}</p>
                        <p className="text-xs text-slate-400 mt-0.5">SKU: {p.sku}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-slate-600">
                      <div>{p.category?.name || 'Unassigned'}</div>
                      <div className="text-slate-400 text-[11px]">{p.brand?.name || ''}</div>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900">
                      ₹{parseFloat(String(p.retail_price)).toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-4 font-bold text-purple-700">
                      ₹{p.dealer_price ? parseFloat(String(p.dealer_price)).toLocaleString('en-IN') : 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold">
                      {p.stock_quantity > 0 ? (
                        <span className="text-emerald-700">{p.stock_quantity} in stock</span>
                      ) : (
                        <span className="text-rose-600">Out of Stock</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5 justify-end">
                        {/* View/ID button */}
                        <button
                          onClick={() => setViewingProduct(p)}
                          className="p-1.5 text-slate-500 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
                          title="View Product Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* Edit/ID button */}
                        <button
                          onClick={() => openEditModal(p)}
                          className="p-1.5 text-slate-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                          title="Edit Product"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        {/* Delete button */}
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Product"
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
      {/* VIEW PRODUCT MODAL (view/id)                                   */}
      {/* ============================================================== */}
      {viewingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-sky-100 text-sky-800">
                  ID #{viewingProduct.id}
                </span>
                <h4 className="font-bold text-slate-900">Product Inspector</h4>
              </div>
              <button
                onClick={() => setViewingProduct(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                <img
                  src={viewingProduct.image_url || 'https://via.placeholder.com/300'}
                  alt={viewingProduct.name}
                  className="w-44 h-44 rounded-xl object-contain bg-slate-50 border border-slate-200 shrink-0 p-2"
                />
                <div className="space-y-3 flex-1">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 leading-tight">
                      {viewingProduct.name}
                    </h3>
                    <p className="text-xs text-slate-500 font-mono mt-1">SKU: {viewingProduct.sku}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                      Category: {viewingProduct.category?.name || 'Standard'}
                    </span>
                    {viewingProduct.brand?.name && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
                        Brand: {viewingProduct.brand.name}
                      </span>
                    )}
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      viewingProduct.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {viewingProduct.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <p className="text-[11px] text-slate-400 uppercase font-bold">Retail MRP</p>
                      <p className="text-lg font-extrabold text-slate-900">
                        ₹{parseFloat(String(viewingProduct.retail_price)).toLocaleString('en-IN')}
                      </p>
                    </div>

                    <div className="p-3 bg-purple-50 rounded-xl border border-purple-100">
                      <p className="text-[11px] text-purple-600 uppercase font-bold">Wholesale Dealer</p>
                      <p className="text-lg font-extrabold text-purple-700">
                        {viewingProduct.dealer_price
                          ? `₹${parseFloat(String(viewingProduct.dealer_price)).toLocaleString('en-IN')}`
                          : 'Not Configured'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Specs & Description */}
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Purification Technology</p>
                <p className="text-sm font-semibold text-slate-800">
                  {viewingProduct.technology || 'Multi-Stage RO + UV + UF Filtration'}
                </p>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Product Description</p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {viewingProduct.description || 'No detailed specifications entered.'}
                </p>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                onClick={() => {
                  const p = viewingProduct;
                  setViewingProduct(null);
                  openEditModal(p);
                }}
                className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl shadow-xs"
              >
                Edit Product →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* ADD / EDIT PRODUCT MODAL (edit/id)                             */}
      {/* ============================================================== */}
      {(isAddModalOpen || editingProduct) && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Water Purifier Product'}
              </h3>
              <button
                onClick={() => {
                  setIsAddModalOpen(false);
                  setEditingProduct(null);
                }}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Product Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">SKU / Model Number *</label>
                  <input
                    type="text"
                    required
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Brand Partner</label>
                  <select
                    value={formData.brand_id}
                    onChange={(e) => setFormData({ ...formData, brand_id: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="">Select Brand</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                    <option value="OUT_OF_STOCK">OUT_OF_STOCK</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Retail MRP (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.retail_price}
                    onChange={(e) => setFormData({ ...formData, retail_price: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-purple-700 mb-1">Dealer Wholesale (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Discounted tier"
                    value={formData.dealer_price}
                    onChange={(e) => setFormData({ ...formData, dealer_price: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-purple-50/40 border border-purple-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Stock Units</label>
                  <input
                    type="number"
                    value={formData.stock_quantity}
                    onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Purification Technology</label>
                <input
                  type="text"
                  placeholder="e.g. RO + UV + UF + TDS Controller"
                  value={formData.technology}
                  onChange={(e) => setFormData({ ...formData, technology: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl resize-none"
                />
              </div>

              <div className="pt-2">
                <ImageUploader
                  label="Product Primary Image"
                  currentUrl={editingProduct?.image_url}
                  onFileSelect={setSelectedFile}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setEditingProduct(null);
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
                  {submitting ? 'Saving...' : editingProduct ? 'Save Product Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
