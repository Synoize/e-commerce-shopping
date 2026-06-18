import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star, ShoppingBag } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { useCartStore } from '../store/useCartStore.js';
import { toast } from 'sonner';

const ProductCard = ({ product }) => {
  const { user, wishlist, toggleWishlist } = useAuthStore();
  const { addToCart } = useCartStore();

  const isWishlisted = wishlist.includes(product._id);
  const outOfStock = product.stock <= 0;

  const handleWishlistToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error('Please log in to manage your wishlist');
      return;
    }
    await toggleWishlist(product._id);
    if (isWishlisted) {
      toast.success('Product removed from wishlist');
    } else {
      toast.success('Product added to wishlist');
    }
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) {
      toast.error('Product is out of stock');
      return;
    }
    addToCart(product, 1);
    toast.success(`${product.name} added to cart`);
  };

  const originalPrice = Math.round(product.price * 1.15);

  return (
    <div className="group bg-white border rounded-xl sm:rounded-2xl overflow-hidden shadow-sm transition-all duration-300 flex flex-col h-full relative">
      {/* Product Image Panel */}
      <Link to={`/products/${product._id}`} className="relative bg-slate-50 flex items-center justify-center overflow-hidden border-b border-slate-100">
        <img
          src={product.images[0]}
          alt={product.name}
          className="h-24 sm:h-32 lg:h-36 w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistToggle}
          className={`absolute top-2 right-2 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white shadow-sm flex items-center justify-center transition-all duration-200 ${isWishlisted ? 'text-red-500 bg-red-50 border-red-100' : 'text-slate-400 hover:text-red-500 hover:bg-red-50'
            }`}
          title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
        >
          <Heart className='w-3 h-3 sm:w-4 sm:h-4' fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>

        {outOfStock && (
          <span className="absolute top-3 left-2 sm:left-3 lg:left-4 bg-red-500 text-white text-[9px] font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-lg z-10">
            Out of Stock
          </span>
        )}

        {product.isBestSeller && !outOfStock && (
          <span className="absolute bottom-3 left-2 sm:left-3 lg:left-4 bg-[#FFC50C] text-slate-900 text-[8px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md">
            Best Seller
          </span>
        )}
      </Link>

      {/* Details Panel */}
      <div className="p-3 flex flex-col flex-1 text-left">
        <div className="flex items-center justify-between">
          <span className="text-[9px] sm:text-[10px] text-slate-400 font-medium uppercase tracking-wider">{product.category?.name || 'New'}</span>
          <div className="flex items-center gap-1 text-xs text-amber-500 font-medium">
            <Star size={12} fill="currentColor" />
            <span className="text-slate-700 font-semibold">{product.ratings.toFixed(1)}</span>
          </div>
        </div>

        <Link to={`/products/${product._id}`} className="block mt-1">
          <h3 className="text-slate-800 font-semibold text-xs sm:text-sm line-clamp-2 hover:text-[#0C831F] transition-colors">{product.name}</h3>
        </Link>

        {/* <p className="text-slate-500 text-xs mt-1 leading-relaxed flex-1">{product.description.substring(0, 50)}...</p> */}

        <div className="flex items-center justify-between gap-2 mt-2">
          <div className="flex flex-col leading-none">
            <span className="text-slate-900 font-bold text-xs sm:text-base">₹{product.price.toLocaleString('en-IN')}</span>
            <span className="text-slate-400 line-through text-[10px] mt-0.5">₹{originalPrice.toLocaleString('en-IN')}</span>
          </div>

          <button
            onClick={handleAddToCart}
            className={`px-5 py-1.5 bg-white border border-secondary text-secondary font-black text-xs uppercase rounded-lg hover:bg-secondary/10 transition-all duration-200 shadow-sm ${outOfStock ? 'opacity-40 cursor-not-allowed border-rose-400 text-rose-500 hover:bg-rose-500/10 shadow-none' : ''
              }`}
            disabled={outOfStock}
          >
            {outOfStock ? 'Out' : 'ADD'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
