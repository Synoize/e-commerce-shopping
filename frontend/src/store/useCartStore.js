import { create } from 'zustand';

// Helper to load cart from localStorage
const loadCartFromStorage = () => {
  try {
    const saved = localStorage.getItem('cartItems');
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    return [];
  }
};

export const useCartStore = create((set, get) => ({
  cartItems: loadCartFromStorage(),
  shippingAddress: null,

  addToCart: (product, quantity = 1) => {
    const { cartItems } = get();
    const existingItem = cartItems.find(item => item.product === product._id);

    let newItems;
    if (existingItem) {
      // Limit to stock
      const newQty = Math.min(product.stock, existingItem.quantity + quantity);
      newItems = cartItems.map(item => 
        item.product === product._id ? { ...item, quantity: newQty } : item
      );
    } else {
      newItems = [
        ...cartItems,
        {
          product: product._id,
          name: product.name,
          price: product.price,
          image: product.images[0],
          stock: product.stock,
          quantity: Math.min(product.stock, quantity)
        }
      ];
    }

    set({ cartItems: newItems });
    localStorage.setItem('cartItems', JSON.stringify(newItems));
  },

  removeFromCart: (productId) => {
    const { cartItems } = get();
    const newItems = cartItems.filter(item => item.product !== productId);
    set({ cartItems: newItems });
    localStorage.setItem('cartItems', JSON.stringify(newItems));
  },

  updateCartQuantity: (productId, quantity) => {
    const { cartItems } = get();
    const newItems = cartItems.map(item => 
      item.product === productId ? { ...item, quantity: Math.max(1, Math.min(item.stock, quantity)) } : item
    );
    set({ cartItems: newItems });
    localStorage.setItem('cartItems', JSON.stringify(newItems));
  },

  clearCart: () => {
    set({ cartItems: [] });
    localStorage.removeItem('cartItems');
  },

  selectAddress: (address) => {
    set({ shippingAddress: address });
  },

  calculateTotals: () => {
    const { cartItems } = get();
    const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
    // Shipping: Free above 999, else 99
    const shippingPrice = itemsPrice === 0 ? 0 : (itemsPrice >= 299 ? 0 : 99);
    // Tax: 18% GST
    const taxPrice = Math.round(itemsPrice * 0.18 * 100) / 100;
    const totalPrice = itemsPrice + shippingPrice + taxPrice;

    return {
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice: Math.round(totalPrice * 100) / 100
    };

    scrollTo(0,0);
  }
}));
