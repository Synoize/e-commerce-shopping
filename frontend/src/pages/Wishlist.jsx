import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { useProductStore } from '../store/useProductStore.js';
import ProductCard from '../components/ProductCard.jsx';
import SEO from '../components/SEO.jsx';

const Wishlist = () => {
  const { wishlist, user } = useAuthStore();
  const { products, fetchProducts, loading } = useProductStore();

  useEffect(() => {
    fetchProducts();
  }, []);

  // Filter products by user's wishlist IDs
  const wishlistedProducts = products.filter(product => wishlist.includes(product._id));

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-180px)] flex flex-col items-center justify-center">
        <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mx-auto border border-slate-100 animate-bounce">
          <Heart size={28} strokeWidth={1} />
        </div>
        <h2 className="text-xl font-bold font-display text-slate-800 mt-6">Access Wishlist</h2>
        <p className="text-slate-550 mt-2 text-xs">Log in to view or manage your personal product wishlist.</p>
        <Link to="/login" className="inline-block bg-secondary hover:bg-secondary/95 text-white font-bold mt-8 rounded-full px-8 py-2.5 text-xs shadow-sm">
          Log In Now
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-12">
      <SEO
        title="Wishlist | My Saved Items"
        description="Manage your saved premium tech and electronics at AirBebin. Easily review or transfer saved items directly to your shopping cart."
        keywords="saved tech products, buy acoustics later, personal wishlist"
      />
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-lg sm:text-2xl font-semibold font-display text-slate-800 tracking-tight capitalize">My Wishlist</h1>
          <p className="text-slate-500 text-xs mt-1">Products you have saved for later</p>
        </div>
        <span className="text-slate-400 text-xs font-bold">
          {wishlistedProducts.length} {wishlistedProducts.length === 1 ? 'Product' : 'Products'}
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3 sm:gap-4 md:gap-5 items-stretch">
          {[...Array(14)].map((_, i) => (
            <div key={i} className="bg-slate-200/50 border border-slate-200/80 rounded-2xl h-[270px] animate-pulse"></div>
          ))}
        </div>
      ) : wishlistedProducts.length === 0 ? (
        <div className="mt-20 flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mx-auto border border-slate-100 animate-bounce">
            <Heart size={28} strokeWidth={1} />
          </div>
          <h2 className="text-xl font-bold font-display text-slate-800 mt-6">Your Wishlist is Empty</h2>
          <p className="text-slate-550 mt-2 text-xs">Tap the heart icon on any premium product to save it here.</p>
          <Link to="/products" className="inline-block bg-secondary hover:bg-secondary/95 text-white font-bold mt-8 rounded-full px-8 py-2.5 text-xs shadow-sm">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3 sm:gap-4 md:gap-5 items-stretch">
          {wishlistedProducts.map(product => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
