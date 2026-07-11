import { create } from 'zustand';
import { apiCall } from '../utils/api.js';

export const useAuthStore = create((set, get) => ({
  user: null,
  addresses: [],
  wishlist: [],
  loading: false,
  isAuthChecked: false,
  error: null,
  pincode: localStorage.getItem('userPincode') || null,
  deliveryAddress: localStorage.getItem('userAddress') || null,
  locationModalOpen: false,

  setPincodeAndAddress: (pincode, address, structuredAddress) => {
    if (pincode) localStorage.setItem('userPincode', pincode);
    else localStorage.removeItem('userPincode');
    if (address) localStorage.setItem('userAddress', address);
    else localStorage.removeItem('userAddress');
    if (structuredAddress) localStorage.setItem('guestAddressData', JSON.stringify(structuredAddress));
    else localStorage.removeItem('guestAddressData');
    set({ pincode, deliveryAddress: address });
  },

  setLocationModalOpen: (open) => set({ locationModalOpen: open }),

  // Check login status & load full profile
  checkAuth: async () => {
    set({ loading: true, error: null });
    try {
      const profile = await apiCall('/auth/profile');
      const profileAddresses = profile.addresses || [];
      
      // Auto-set delivery address from profile if not already set in localStorage
      const activePincode = localStorage.getItem('userPincode');
      const activeAddress = localStorage.getItem('userAddress');
      
      let pincodeVal = activePincode;
      let addressVal = activeAddress;
      
      if (!activePincode && profileAddresses.length > 0) {
        const defaultAddr = profileAddresses.find(a => a.isDefault) || profileAddresses[0];
        const formatted = `${defaultAddr.street}, ${defaultAddr.city}, ${defaultAddr.state} - ${defaultAddr.postalCode}`;
        localStorage.setItem('userPincode', defaultAddr.postalCode);
        localStorage.setItem('userAddress', formatted);
        pincodeVal = defaultAddr.postalCode;
        addressVal = formatted;
      }

      set({ 
        user: { _id: profile._id, name: profile.name, email: profile.email, phone: profile.phone, role: profile.role },
        addresses: profileAddresses,
        wishlist: profile.wishlist || [],
        pincode: pincodeVal,
        deliveryAddress: addressVal,
        loading: false,
        isAuthChecked: true
      });

      // Sync guest address if exists
      const guestAddrStr = localStorage.getItem('guestAddressData');
      if (guestAddrStr) {
        try {
          const guestAddr = JSON.parse(guestAddrStr);
          const exists = profileAddresses.some(
            addr => addr.postalCode === guestAddr.postalCode &&
            addr.street.toLowerCase() === guestAddr.street.toLowerCase()
          );
          if (!exists) {
            await get().addAddress({ ...guestAddr, isDefault: profileAddresses.length === 0 });
          }
          localStorage.removeItem('guestAddressData');
        } catch (syncErr) {
          console.error('Failed to sync guest address on auth check:', syncErr);
        }
      }

      return profile;
    } catch (err) {
      set({ user: null, addresses: [], wishlist: [], loading: false, isAuthChecked: true });
      return null;
    }
  },

  register: async (name, email, password, phone) => {
    set({ loading: true, error: null });
    try {
      const user = await apiCall('/auth/register', {
        method: 'POST',
        body: { name, email, password, phone }
      });
      set({ user, loading: false });
      await get().checkAuth(); // Load full addresses/wishlist
      return user;
    } catch (err) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const user = await apiCall('/auth/login', {
        method: 'POST',
        body: { email, password }
      });
      set({ user, loading: false });
      await get().checkAuth(); // Load full addresses/wishlist
      return user;
    } catch (err) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  logout: async () => {
    set({ loading: true });
    try {
      await apiCall('/auth/logout', { method: 'POST' });
      localStorage.removeItem('userPincode');
      localStorage.removeItem('userAddress');
      set({ user: null, addresses: [], wishlist: [], pincode: null, deliveryAddress: null, loading: false, error: null });
    } catch (err) {
      set({ loading: false });
    }
  },

  updateProfile: async (profileData) => {
    set({ loading: true, error: null });
    try {
      const updated = await apiCall('/auth/profile', {
        method: 'PUT',
        body: profileData
      });
      set({ 
        user: { _id: updated._id, name: updated.name, email: updated.email, phone: updated.phone, role: updated.role },
        loading: false 
      });
      return updated;
    } catch (err) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  addAddress: async (addressData) => {
    set({ loading: true, error: null });
    try {
      const addresses = await apiCall('/auth/addresses', {
        method: 'POST',
        body: addressData
      });
      set({ addresses, loading: false });
      return addresses;
    } catch (err) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  removeAddress: async (addressId) => {
    set({ loading: true, error: null });
    try {
      const addresses = await apiCall(`/auth/addresses/${addressId}`, {
        method: 'DELETE'
      });
      set({ addresses, loading: false });
      return addresses;
    } catch (err) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  updateAddress: async (addressId, addressData) => {
    set({ loading: true, error: null });
    try {
      const addresses = await apiCall(`/auth/addresses/${addressId}`, {
        method: 'PUT',
        body: addressData
      });
      set({ addresses, loading: false });
      return addresses;
    } catch (err) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  toggleWishlist: async (productId) => {
    try {
      const res = await apiCall(`/products/${productId}/wishlist`, {
        method: 'POST'
      });
      set({ wishlist: res.wishlist || [] });
      return res;
    } catch (err) {
      console.error('Failed to toggle wishlist:', err);
    }
  }
}));
