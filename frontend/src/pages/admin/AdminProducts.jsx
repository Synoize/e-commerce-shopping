import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X, Star, Sparkles, Check, AlertCircle, Upload } from 'lucide-react';
import { apiCall } from '../../utils/api.js';
import { toast } from 'sonner';

const AdminProducts = () => {
  const [productsList, setProductsList] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal & Form States
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [images, setImages] = useState('');
  const [uploading, setUploading] = useState(false);
  const [stock, setStock] = useState('');
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const prods = await apiCall('/products');
      if (Array.isArray(prods)) {
        setProductsList(prods);
      } else if (prods && Array.isArray(prods.products)) {
        setProductsList(prods.products);
      } else {
        setProductsList([]);
      }
      const cats = await apiCall('/products/categories');
      setCategoriesList(cats);
    } catch (err) {
      toast.error('Failed to load catalog datasets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openForm = (prod = null) => {
    if (prod) {
      setEditingProduct(prod);
      setName(prod.name || '');
      setDescription(prod.description || '');
      setPrice(prod.price !== undefined && prod.price !== null ? prod.price : '');
      setCategory(prod.category?._id || prod.category || '');
      setImages(Array.isArray(prod.images) ? prod.images.join(', ') : '');
      setStock(prod.stock !== undefined && prod.stock !== null ? prod.stock : '');
      setIsBestSeller(prod.isBestSeller || false);
      setIsFeatured(prod.isFeatured || false);
    } else {
      setEditingProduct(null);
      setName('');
      setDescription('');
      setPrice('');
      setCategory(categoriesList[0]?._id || '');
      setImages('');
      setStock('');
      setIsBestSeller(false);
      setIsFeatured(false);
    }
    setUploading(false);
    setShowModal(true);
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadPromises = files.map(file => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = async () => {
            try {
              const res = await apiCall('/admin/upload', {
                method: 'POST',
                body: {
                  base64Image: reader.result,
                  fileName: file.name
                }
              });
              resolve(res.url);
            } catch (err) {
              reject(err);
            }
          };
          reader.onerror = (error) => reject(error);
        });
      });

      const uploadedUrls = await Promise.all(uploadPromises);
      const existingUrls = images ? images.split(',').map(url => url.trim()).filter(Boolean) : [];
      const updatedUrls = [...existingUrls, ...uploadedUrls];
      setImages(updatedUrls.join(', '));
      toast.success('Images uploaded successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to upload images');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name || !description || !price || !category || !images || stock === '') {
      toast.error('Please complete all form fields');
      return;
    }

    const imagesArray = images.split(',').map(url => url.trim()).filter(url => url.length > 0);
    setSaving(true);
    try {
      const payload = {
        name,
        description,
        price: Number(price),
        category,
        images: imagesArray,
        stock: Number(stock),
        isBestSeller,
        isFeatured
      };

      if (editingProduct) {
        await apiCall(`/products/${editingProduct._id}`, {
          method: 'PUT',
          body: payload
        });
        toast.success('Product updated successfully');
      } else {
        await apiCall('/products', {
          method: 'POST',
          body: payload
        });
        toast.success('Product created successfully');
      }
      setShowModal(false);
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to save product details');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (productId) => {
    if (window.confirm('Are you sure you want to remove this product from inventory?')) {
      try {
        await apiCall(`/products/${productId}`, { method: 'DELETE' });
        toast.success('Product removed successfully');
        loadData();
      } catch (err) {
        toast.error(err.message || 'Failed to delete product');
      }
    }
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Header controls */}
      <div className="flex items-center justify-between border-b border-slate-200/60 pb-5">
        <div>
          <h2 className="text-2xl font-black font-display text-slate-800 tracking-tight">Products Catalog</h2>
          <p className="text-xs text-slate-500 mt-1">Manage active catalog items, stock limits, and promo tags.</p>
        </div>
        <button 
          onClick={() => openForm(null)}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-[#0C831F] hover:bg-[#0a6618] text-white font-bold text-xs rounded-xl shadow-sm hover:-translate-y-0.5 transition-all"
        >
          <Plus size={14} /> Add Product
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="spinner"></div>
        </div>
      ) : productsList.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-slate-200 rounded-3xl bg-white">
          <p className="text-xs text-slate-500 font-medium">Your catalog is currently empty.</p>
          <button onClick={() => openForm(null)} className="mt-4 px-4 py-2 bg-secondary text-white font-bold text-xs rounded-xl">Create First Product</button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-slate-100 text-slate-700">
              <thead className="bg-slate-50 text-slate-500 font-black uppercase tracking-wider text-[9px] border-b border-slate-100">
                <tr>
                  <th className="p-4">Product Info</th>
                  <th className="p-4">Category</th>
                  <th className="p-4 text-right">Price</th>
                  <th className="p-4 text-center">Stock</th>
                  <th className="p-4 text-center">Tags</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {productsList.map(p => (
                  <tr key={p._id} className="hover:bg-slate-50/50">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-100 p-1 flex items-center justify-center shrink-0">
                          <img src={p.images?.[0]} alt={p.name} className="max-h-8 object-contain" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800 truncate max-w-[180px] sm:max-w-[240px]">{p.name}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5 truncate max-w-[200px]">{p.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-semibold text-slate-500">
                      {p.category?.name || 'Uncategorized'}
                    </td>
                    <td className="p-4 text-right font-bold text-slate-800">
                      ₹{p.price !== undefined && p.price !== null ? p.price.toLocaleString('en-IN') : '0'}
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center font-bold px-2 py-0.5 rounded-full text-[10px] border ${
                        p.stock === 0 ? 'bg-red-50 text-red-600 border-red-100' :
                        p.stock < 5 ? 'bg-amber-50 text-amber-600 border-amber-100 animate-pulse' :
                        'bg-slate-50 text-slate-600 border-slate-100'
                      }`}>
                        {p.stock} units
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-1.5">
                        {p.isBestSeller && (
                          <span className="p-1 bg-[#FFC50C]/10 border border-[#FFC50C]/25 text-[#9E7A00] rounded-md" title="Best Seller">
                            <Star size={12} fill="currentColor" />
                          </span>
                        )}
                        {p.isFeatured && (
                          <span className="p-1 bg-[#0C831F]/10 border border-[#0C831F]/25 text-[#0C831F] rounded-md" title="Featured Selection">
                            <Sparkles size={12} />
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => openForm(p)}
                          className="p-2 text-slate-400 hover:text-secondary hover:bg-slate-50 rounded-xl transition-all"
                          title="Edit Product"
                        >
                          <Edit size={14} />
                        </button>
                        <button 
                          onClick={() => handleDelete(p._id)}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                          title="Delete Product"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CRUD MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[200] p-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 w-full max-w-lg shadow-2xl relative text-left animate-scale-up max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setShowModal(false)} 
              className="absolute top-6 right-6 text-slate-400 hover:text-slate-700 transition-colors"
            >
              <X size={18} />
            </button>
            <h2 className="text-lg font-bold font-display text-slate-800 mb-6">
              {editingProduct ? 'Modify Product Details' : 'Add Catalog Item'}
            </h2>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="form-group mb-0">
                <label className="form-label text-xs text-slate-500 font-bold uppercase tracking-wider block mb-2">Product Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="form-control text-xs font-semibold" placeholder="e.g. AcousticMax Pro" />
              </div>

              <div className="form-group mb-0">
                <label className="form-label text-xs text-slate-500 font-bold uppercase tracking-wider block mb-2">Description</label>
                <textarea rows="3" value={description} onChange={(e) => setDescription(e.target.value)} className="form-control text-area text-xs font-medium" placeholder="Product sales copy..." />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="form-group mb-0">
                  <label className="form-label text-xs text-slate-500 font-bold uppercase tracking-wider block mb-2">Price (₹)</label>
                  <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="form-control text-xs font-bold" placeholder="Price..." />
                </div>
                <div className="form-group mb-0">
                  <label className="form-label text-xs text-slate-500 font-bold uppercase tracking-wider block mb-2">Inventory Stock</label>
                  <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} className="form-control text-xs font-bold" placeholder="Available units..." />
                </div>
              </div>

              <div className="form-group mb-0">
                <label className="form-label text-xs text-slate-500 font-bold uppercase tracking-wider block mb-2">Product Category</label>
                <select 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value)} 
                  className="bg-white border border-slate-200 rounded-xl text-xs font-bold px-4 py-2.5 w-full outline-none focus:border-secondary shadow-sm"
                >
                  {categoriesList.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group mb-0 text-left">
                <label className="form-label text-xs text-slate-500 font-bold uppercase tracking-wider block mb-2">Product Images</label>
                <div className="space-y-3">
                  <input 
                    type="text" 
                    value={images} 
                    onChange={(e) => setImages(e.target.value)} 
                    className="form-control text-xs font-semibold" 
                    placeholder="URLs comma-separated (e.g., URL1, URL2...)" 
                  />
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-350 rounded-xl cursor-pointer text-xs font-bold text-slate-650 transition-all">
                      <Upload size={14} className="text-slate-500" />
                      <span>{uploading ? 'Uploading...' : 'Upload Local Image(s)'}</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        multiple 
                        onChange={handleFileUpload} 
                        className="hidden" 
                        disabled={uploading}
                      />
                    </label>
                    {uploading && (
                      <div className="spinner h-4 w-4 border-2 border-secondary border-t-transparent animate-spin rounded-full"></div>
                    )}
                  </div>
                  {images && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {images.split(',').map(url => url.trim()).filter(Boolean).map((url, index) => (
                        <div key={index} className="relative group w-12 h-12 rounded-lg border border-slate-200 overflow-hidden bg-slate-50 p-1 flex items-center justify-center shrink-0">
                          <img src={url} alt={`preview-${index}`} className="max-h-10 max-w-10 object-contain" />
                          <button
                            type="button"
                            onClick={() => {
                              const list = images.split(',').map(u => u.trim()).filter(Boolean);
                              list.splice(index, 1);
                              setImages(list.join(', '));
                            }}
                            className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Remove image"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-6 pt-2 select-none">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-650 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={isBestSeller} 
                    onChange={(e) => setIsBestSeller(e.target.checked)} 
                    className="w-4.5 h-4.5 rounded bg-slate-50 border-slate-200 text-secondary accent-secondary focus:ring-0"
                  />
                  <span>Mark Best Seller</span>
                </label>
                
                <label className="flex items-center gap-2 text-xs font-bold text-slate-650 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={isFeatured} 
                    onChange={(e) => setIsFeatured(e.target.checked)} 
                    className="w-4.5 h-4.5 rounded bg-slate-50 border-slate-200 text-secondary accent-secondary focus:ring-0"
                  />
                  <span>Mark Featured Selection</span>
                </label>
              </div>

              <button 
                type="submit" 
                className="w-full bg-[#0C831F] hover:bg-[#0a6618] text-white font-bold rounded-xl py-3 text-xs shadow-sm mt-4 transition-colors flex items-center justify-center gap-2"
                disabled={saving}
              >
                {saving ? (
                  <div className="spinner h-4 w-4"></div>
                ) : (
                  editingProduct ? 'Update Inventory' : 'Create Product'
                )}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminProducts;
