import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X, Upload } from 'lucide-react';
import { apiCall } from '../../utils/api.js';
import { toast } from 'sonner';

const AdminCategories = () => {
  const [categoriesList, setCategoriesList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal & Form States
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [uploading, setUploading] = useState(false);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await apiCall('/products/categories');
      setCategoriesList(data);
    } catch (err) {
      toast.error('Failed to load category dataset');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openForm = (cat = null) => {
    if (cat) {
      setEditingCategory(cat);
      setName(cat.name);
      setDescription(cat.description);
      setImage(cat.image || '');
    } else {
      setEditingCategory(null);
      setName('');
      setDescription('');
      setImage('');
    }
    setUploading(false);
    setShowModal(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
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
          setImage(res.url);
          toast.success('Category banner uploaded successfully');
        } catch (err) {
          toast.error(err.message || 'Failed to upload image');
        } finally {
          setUploading(false);
        }
      };
      reader.onerror = (error) => {
        toast.error('Error reading file');
        setUploading(false);
      };
    } catch (err) {
      toast.error('Failed to process file');
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name || !description) {
      toast.error('Category Name and Description are required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name,
        description,
        image: image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=800&auto=format&fit=crop'
      };

      if (editingCategory) {
        await apiCall(`/products/categories/${editingCategory._id}`, {
          method: 'PUT',
          body: payload
        });
        toast.success('Category updated successfully');
      } else {
        await apiCall('/products/categories', {
          method: 'POST',
          body: payload
        });
        toast.success('Category created successfully');
      }
      setShowModal(false);
      loadCategories();
    } catch (err) {
      toast.error(err.message || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (catId) => {
    if (window.confirm('Are you sure you want to delete this category? Products linked to it might become uncategorized.')) {
      try {
        await apiCall(`/products/categories/${catId}`, { method: 'DELETE' });
        toast.success('Category removed successfully');
        loadCategories();
      } catch (err) {
        toast.error(err.message || 'Failed to delete category');
      }
    }
  };

  return (
    <div className="space-y-6 text-left">

      {/* Header controls */}
      <div className="flex items-center justify-between border-b border-slate-200/60 pb-5">
        <div>
          <h2 className="text-2xl font-black font-display text-slate-800 tracking-tight">Product Categories</h2>
          <p className="text-xs text-slate-500 mt-1">Manage catalog collections, banner pictures, and divisions.</p>
        </div>
        <button
          onClick={() => openForm(null)}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-[#0C831F] hover:bg-[#0a6618] text-white font-bold text-xs rounded-xl shadow-sm hover:-translate-y-0.5 transition-all"
        >
          <Plus size={14} /> Add Category
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="spinner"></div>
        </div>
      ) : categoriesList.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-slate-200 rounded-3xl bg-white">
          <p className="text-xs text-slate-500 font-medium">No categories created yet.</p>
          <button onClick={() => openForm(null)} className="mt-4 px-4 py-2 bg-secondary text-white font-bold text-xs rounded-xl">Add First Category</button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3 sm:gap-4 md:gap-5 items-stretch">
          {categoriesList.map(cat => (
            <div className="h-32 bg-slate-100 relative overflow-hidden rounded-2xl">
              <img
                src={
                  cat.image ||
                  "https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=800&auto=format&fit=crop"
                }
                alt={cat.name}
                className="w-full h-full object-cover"
              />

              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-3">
                <h3 className="text-white font-bold text-sm leading-tight">
                  {cat.name}
                </h3>

                {cat.description && (
                  <p className="text-white/80 text-[10px] line-clamp-2">
                    {cat.description}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="absolute top-2 right-2 flex items-center gap-2">
                <button
                  onClick={() => openForm(cat)}
                  className="p-1.5 bg-white/90 backdrop-blur-sm rounded-md text-slate-700 hover:text-secondary transition-all"
                  title="Edit Category"
                >
                  <Edit size={12} />
                </button>

                <button
                  onClick={() => handleDelete(cat._id)}
                  className="p-1.5 bg-white/90 backdrop-blur-sm rounded-md text-slate-700 hover:text-red-500 transition-all"
                  title="Delete Category"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CRUD MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[200] p-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl relative text-left animate-scale-up">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-slate-700 transition-colors"
            >
              <X size={18} />
            </button>
            <h2 className="text-lg font-bold font-display text-slate-800 mb-6">
              {editingCategory ? 'Update Category Details' : 'Add New Category'}
            </h2>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="form-group mb-0">
                <label className="form-label text-xs text-slate-500 font-bold uppercase tracking-wider block mb-2">Category Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="form-control text-xs font-semibold" placeholder="e.g. Premium Audio" />
              </div>

              <div className="form-group mb-0">
                <label className="form-label text-xs text-slate-500 font-bold uppercase tracking-wider block mb-2">Description</label>
                <textarea rows="3" value={description} onChange={(e) => setDescription(e.target.value)} className="form-control text-area text-xs font-medium" placeholder="Describe this collection..." />
              </div>

              <div className="form-group mb-0 text-left">
                <label className="form-label text-xs text-slate-500 font-bold uppercase tracking-wider block mb-2">Category Banner Image</label>
                <div className="space-y-3">
                  <input
                    type="text"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    className="form-control text-xs font-semibold"
                    placeholder="https://images.unsplash.com/..."
                  />
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-350 rounded-xl cursor-pointer text-xs font-bold text-slate-650 transition-all">
                      <Upload size={14} className="text-slate-500" />
                      <span>{uploading ? 'Uploading...' : 'Upload Local Image'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                        disabled={uploading}
                      />
                    </label>
                    {uploading && (
                      <div className="spinner h-4 w-4 border-2 border-secondary border-t-transparent animate-spin rounded-full"></div>
                    )}
                  </div>
                  {image && (
                    <div className="relative group w-24 h-16 rounded-lg border border-slate-200 overflow-hidden bg-slate-50 p-1 flex items-center justify-center shrink-0">
                      <img src={image} alt="preview" className="max-h-full max-w-full object-contain" />
                      <button
                        type="button"
                        onClick={() => setImage('')}
                        className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove image"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#0C831F] hover:bg-[#0a6618] text-white font-bold rounded-xl py-3 text-xs shadow-sm mt-4 transition-colors flex items-center justify-center gap-2"
                disabled={saving}
              >
                {saving ? (
                  <div className="spinner h-4 w-4"></div>
                ) : (
                  editingCategory ? 'Update Category' : 'Save Category'
                )}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminCategories;
