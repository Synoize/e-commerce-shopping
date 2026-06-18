import { create } from 'zustand';
import { apiCall } from '../utils/api.js';

export const useProductStore = create((set) => ({
  products: [],
  page: 1,
  pages: 1,
  totalProducts: 0,
  product: null,
  categories: [],
  loading: false,
  error: null,

  fetchCategories: async () => {
    try {
      const categories = await apiCall('/products/categories');
      set({ categories });
    } catch (err) {
      console.error('Failed to fetch categories:', err.message);
    }
  },

  fetchProducts: async (filters = {}) => {
    scrollTo(0,0);
    set({ loading: true, error: null });
    try {
      const params = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
          params.append(key, filters[key]);
        }
      });
      const data = await apiCall(`/products?${params.toString()}`);
      if (Array.isArray(data)) {
        set({ products: data, page: 1, pages: 1, totalProducts: data.length, loading: false });
      } else {
        set({ 
          products: data.products || [], 
          page: data.page || 1, 
          pages: data.pages || 1, 
          totalProducts: data.totalProducts || 0,
          loading: false 
        });
      }
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  fetchProductById: async (id) => {
    set({ loading: true, error: null, product: null });
    try {
      const product = await apiCall(`/products/${id}`);
      set({ product, loading: false });
      return product;
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  createProductReview: async (productId, rating, comment) => {
    set({ loading: true, error: null });
    try {
      const res = await apiCall(`/products/${productId}/reviews`, {
        method: 'POST',
        body: { rating, comment }
      });
      set({ loading: false });
      return res;
    } catch (err) {
      set({ error: err.message, loading: false });
      throw err;
    }
  }
}));
