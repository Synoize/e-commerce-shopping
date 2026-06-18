import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, Plus, Minus, ArrowRight, ShieldCheck, ShoppingCart, X } from 'lucide-react';
import { useCartStore } from '../store/useCartStore.js';
import { useAuthStore } from '../store/useAuthStore.js';
import SEO from '../components/SEO.jsx';
import { toast } from 'sonner';

const Cart = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { cartItems, updateCartQuantity, removeFromCart, calculateTotals } = useCartStore();

  const { itemsPrice, shippingPrice, taxPrice, totalPrice } = calculateTotals();
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const handleQtyChange = (productId, newQty, stock) => {
    if (newQty > stock) {
      toast.error(`Only ${stock} items available in stock`);
      return;
    }
    updateCartQuantity(productId, newQty);
  };

  const handleCheckout = () => {
    if (!user) {
      toast.error('Please log in to continue to checkout');
      navigate('/login?redirect=checkout');
      return;
    }
    navigate('/checkout');
  };

  return (
    <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-12">
      <SEO
        title="Shopping Cart"
        description="Review the items in your shopping cart before proceeding to checkout. Safe payments, fast delivery, and simple checkout options."
        keywords="shopping cart, electronics shopping cart, checkout gadgets"
      />

      {/* Visual Heading */}
      <div className="mb-6 text-left">
        <h1 className="text-lg sm:text-2xl font-semibold font-display text-slate-800 tracking-tight capitalize">
          Shopping Cart
        </h1>

        <span className="text-slate-400 text-xs font-bold">
          {cartItems.length} {cartItems.length === 1 ? 'Product' : 'Products'}
        </span>
      </div>

      {cartItems.length === 0 ? (
        <div className="mt-20 flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mx-auto border border-slate-100 animate-bounce">
            <ShoppingCart size={28} strokeWidth={1} />
          </div>
          <h2 className="text-xl font-bold font-display text-slate-800 mt-6">Your Cart is Empty</h2>
          <p className="text-slate-550 mt-2 text-xs">Looks like you haven't added anything to your cart yet.</p>
          <Link to="/products" className="inline-block bg-secondary hover:bg-secondary/95 text-white font-bold mt-8 rounded-full px-8 py-2.5 text-xs shadow-sm">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-10 items-start">
          {/* Items Column */}
          <div className="space-y-4">
            {cartItems.map((item) => (
              <div key={item.product} className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 p-3 sm:p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
                <div className="flex items-center gap-4">
                  <Link to={`/products/${item.product}`} className="bg-slate-50 rounded-xl overflow-hidden w-16 h-16 flex items-center justify-center border border-slate-100">
                    <img src={item.image} alt={item.name} className="object-cover h-full w-full" />
                  </Link>

                  <div>
                    <Link to={`/products/${item.product}`} className="block">
                      <h4 className="font-bold text-slate-800 text-sm hover:text-secondary transition-colors max-w-[200px] sm:max-w-[300px] truncate">{item.name}</h4>
                    </Link>
                    <p className="text-xs text-slate-500 mt-1">₹{item.price.toLocaleString('en-IN')} each</p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                  {/* Quantity controls */}
                  <div className="flex items-center bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm text-slate-700">
                    <button
                      onClick={() => handleQtyChange(item.product, item.quantity - 1, item.stock)}
                      className="p-2 sm:p-3 hover:bg-slate-50 text-xs transition-colors"
                    >
                      <Minus size={11} />
                    </button>
                    <span className="px-3 text-xs font-semibold text-slate-800">{item.quantity}</span>
                    <button
                      onClick={() => handleQtyChange(item.product, item.quantity + 1, item.stock)}
                      className="p-2 sm:p-3 hover:bg-slate-50 text-xs transition-colors"
                    >
                      <Plus size={11} />
                    </button>
                  </div>

                  {/* Product total price */}
                  <div className="font-display font-bold text-slate-800 text-sm w-20 text-right">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => {
                      removeFromCart(item.product);
                      toast.success(`${item.name} removed from cart`);
                    }}
                    className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white border border-slate-200 text-slate-400 hover:bg-red-50 hover:border-red-200 hover:text-red-500 transition-all duration-200"
                    title="Remove Item"
                  >
                    <X size={14} strokeWidth={2} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Column */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm md:sticky md:top-32">
            <h3 className="text-lg font-bold font-display text-slate-800 mb-4">Order Summary</h3>

            <div className="flex justify-between text-xs text-slate-555 mb-2">
              <span>Subtotal ({cartCount} {cartCount === 1 ? 'item' : 'items'})</span>
              <span className="font-bold text-slate-800">
                ₹{itemsPrice.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="mb-4 bg-slate-50/80 border border-slate-200/60 rounded-2xl px-4 py-3 text-left">
              <div className="space-y-2 max-h-[160px] overflow-y-auto">
                {cartItems.map((item) => (
                  <div key={item.product} className="flex justify-between items-start text-xs gap-3">
                    <div className="min-w-0">
                      <p className="font-bold text-slate-800 truncate">{item.name}</p>
                      <p className="text-[10px] text-slate-450 mt-0.5">{item.quantity} x ₹{item.price.toLocaleString('en-IN')}</p>
                    </div>
                    <span className="font-bold text-slate-800 shrink-0">+₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between text-xs text-slate-550 mb-3.5">
              <span>Shipping Charges</span>
              <span>
                {shippingPrice === 0 ? (
                  <span className="text-[#0C831F] font-bold">FREE</span>
                ) : (
                  <span className="text-slate-800 font-medium">₹{shippingPrice.toLocaleString('en-IN')}</span>
                )}
              </span>
            </div>

            <div className="flex justify-between text-xs text-slate-550 mb-3.5">
              <span>Tax (18% GST)</span>
              <span className="text-slate-800 font-medium">₹{taxPrice.toLocaleString('en-IN')}</span>
            </div>

            {shippingPrice > 0 && (
              <p className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-[10px] leading-relaxed text-slate-500">
                Add{" "}
                <strong>
                  ₹{(299 - itemsPrice).toLocaleString("en-IN")}
                </strong>{" "}
                more to your cart to unlock <span className="text-green-600">FREE Shipping</span>.
              </p>
            )}

            <hr className="border-slate-100 mt-4 mb-2" />

            <div className="flex justify-between items-center mb-6">
              <span className="font-semibold text-slate-700 text-sm">Total Price</span>
              <span className="font-display font-bold text-xl text-secondary">₹{totalPrice.toLocaleString('en-IN')}</span>
            </div>

            <button
              onClick={handleCheckout}
              className="group w-full flex items-center justify-center gap-2 bg-secondary hover:bg-secondary/95 text-white font-bold rounded-xl py-3.5 shadow-sm transition-colors text-sm"
            >
              Proceed to Checkout <ArrowRight size={16} className='group-hover:translate-x-1 duration-300 transition-all'/>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
