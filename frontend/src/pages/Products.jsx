import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Star, X, SlidersHorizontal, RefreshCw, ShoppingBag, ChevronRight, ChevronLeft } from 'lucide-react';
import { useProductStore } from '../store/useProductStore.js';
import ProductCard from '../components/ProductCard.jsx';
import SEO from '../components/SEO.jsx';

const Products = () => {
  const { search } = useLocation();
  const navigate = useNavigate();
  const { products, categories, fetchProducts, fetchCategories, loading, page: currentPage, pages: totalPages } = useProductStore();

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');
  const [sortOption, setSortOption] = useState('newest');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const queryParams = new URLSearchParams(search);
  const searchParam = queryParams.get('search') || '';
  const catParam = queryParams.get('category') || '';
  const bestSellerParam = queryParams.get('isBestSeller') || '';
  const featuredParam = queryParams.get('isFeatured') || '';
  const pageParam = queryParams.get('page') || '1';

  // Sync with URL query parameters
  useEffect(() => {
    fetchCategories();

    setSearchQuery(searchParam);
    if (catParam) {
      setSelectedCategories([catParam]);
    } else {
      setSelectedCategories([]);
    }

    const filters = {
      search: searchParam,
      category: catParam,
      isBestSeller: bestSellerParam,
      isFeatured: featuredParam,
      sort: sortOption,
      page: Number(pageParam)
    };

    fetchProducts(filters);
  }, [search]);

  // Apply filters manually
  const applyFilters = (pageNum = 1, customSort = null) => {
    const filters = {
      search: searchQuery,
      category: selectedCategories.join(','),
      minPrice,
      maxPrice,
      rating: minRating,
      sort: customSort !== null ? customSort : sortOption,
      page: pageNum,
      isBestSeller: bestSellerParam,
      isFeatured: featuredParam
    };
    fetchProducts(filters);
  };

  // Reset filters
  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategories([]);
    setMinPrice('');
    setMaxPrice('');
    setMinRating('');
    setSortOption('newest');
    navigate('/products');
  };


  const getPageTitle = () => {
    if (searchQuery) {
      return `Search: "${searchQuery}"`;
    }
    if (selectedCategories.length > 0) {
      const activeCat = categories.find(c => c._id === selectedCategories[0]);
      if (activeCat) return activeCat.name;
    }
    if (bestSellerParam === 'true') {
      return "Best Sellers";
    }
    if (featuredParam === 'true') {
      return "Featured Products";
    }
    return 'Explore Products';
  };

  return (
    <section className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-12">
      <SEO
        title="Products | Catalog"
        description="Explore the AirBebin premium catalog. Filter through active headphones, smartwatches, flagship mobile devices and workspace assets."
        keywords="smartphones catalog, smartwatch store, purchase headphones online, order premium gadgets, electronics discount"
      />

      {/* Visual Heading */}
      <div className="mb-6 text-left">
        <h1 className="text-lg sm:text-2xl font-semibold font-display text-slate-800 tracking-tight capitalize">
          {getPageTitle()}
        </h1>

        <span className="text-slate-400 text-xs font-bold">
          {products.length} {products.length === 1 ? 'Product' : 'Products'}
        </span>
      </div>

      {/* DESKTOP FILTER BAR (Hides on Mobile) */}
      <div className="hidden md:flex flex-wrap items-center justify-between mb-8 text-xs font-semibold text-slate-655 gap-4 text-left">
        <div className="flex flex-wrap items-center gap-6">
          {/* Category Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Category</span>
            <select
              value={selectedCategories[0] || ''}
              onChange={(e) => {
                const val = e.target.value;
                const params = new URLSearchParams(search);
                if (val) {
                  params.set('category', val);
                } else {
                  params.delete('category');
                }
                params.delete('page');
                navigate(`/products?${params.toString()}`);
              }}
              className="bg-transparent border-b border-slate-250 pb-0.5 font-bold text-slate-700 outline-none cursor-pointer focus:border-secondary"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Price</span>
            <input
              type="number"
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-16 bg-transparent border-b border-slate-250 pb-0.5 text-center font-bold text-slate-700 placeholder-slate-300 focus:border-secondary outline-none"
            />
            <span className="text-slate-400 font-medium">-</span>
            <input
              type="number"
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-16 bg-transparent border-b border-slate-250 pb-0.5 text-center font-bold text-slate-700 placeholder-slate-300 focus:border-secondary outline-none"
            />
          </div>

          {/* Apply Button */}
          <button
            onClick={() => applyFilters(1)}
            className="px-6 py-2 bg-black hover:bg-slate-900 text-white font-bold rounded-lg shadow-sm transition-all text-[11px]"
          >
            Apply
          </button>

          {/* Reset button */}
          {(selectedCategories.length > 0 || minPrice || maxPrice || searchQuery || sortOption !== 'newest') && (
            <button
              onClick={resetFilters}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-500 transition-colors"
              title="Reset Filters"
            >
              <RefreshCw size={13} /> Reset
            </button>
          )}
        </div>

        {/* Sort By Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Sort By</span>
          <select
            value={sortOption}
            onChange={(e) => {
              const val = e.target.value;
              setSortOption(val);
              applyFilters(1, val);
            }}
            className="bg-transparent border-b border-slate-250 pb-0.5 font-bold text-slate-700 outline-none cursor-pointer focus:border-secondary"
          >
            <option value="newest">Featured</option>
            <option value="priceAsc">Price: Low to High</option>
            <option value="priceDesc">Price: High to Low</option>
            <option value="ratingDesc">Top Rated</option>
          </select>
        </div>
      </div>

      {/* MOBILE FILTER TRIGGER BAR (Hides on Desktop) */}
      <div className="lg:hidden flex items-center justify-between gap-4 mb-6">
        <button
          onClick={() => setMobileFilterOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 shadow-sm"
        >
          <SlidersHorizontal size={14} /> Filters
        </button>

        <select
          value={sortOption}
          onChange={(e) => {
            const val = e.target.value;
            setSortOption(val);
            applyFilters(1, val);
          }}
          className="bg-white border border-slate-200 rounded-lg text-xs font-bold px-4 py-2 text-slate-700 outline-none focus:border-secondary shadow-sm"
        >
          <option value="newest">Newest First</option>
          <option value="priceAsc">Price: Low to High</option>
          <option value="priceDesc">Price: High to Low</option>
          <option value="ratingDesc">Top Rated</option>
        </select>
      </div>


      {/* MOBILE FILTERS DRAWER (Slides Left to Right) */}
      {mobileFilterOpen && (
        <div
          onClick={() => setMobileFilterOpen(false)}
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-[150] flex animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-72 bg-white h-screen p-6 shadow-2xl flex flex-col justify-between text-left animate-slide-right"
          >
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                <h3 className="text-base font-bold font-display text-slate-800">Filters</h3>
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-50"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="space-y-6">
                {/* Category select */}
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Category</label>
                  <select
                    value={selectedCategories[0] || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      const params = new URLSearchParams(search);
                      if (val) {
                        params.set('category', val);
                      } else {
                        params.delete('category');
                      }
                      params.delete('page');
                      navigate(`/products?${params.toString()}`);
                    }}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-bold text-slate-750 outline-none w-full cursor-pointer focus:border-secondary"
                  >
                    <option value="">All Categories</option>
                    {categories.map(cat => (
                      <option key={cat._id} value={cat._id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                {/* Price range */}
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Price Range (₹)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 outline-none text-center focus:border-secondary"
                    />
                    <span className="text-slate-400 font-medium">-</span>
                    <input
                      type="number"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 outline-none text-center focus:border-secondary"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  applyFilters(1);
                  setMobileFilterOpen(false);
                }}
                className="w-full bg-secondary border-secondary hover:bg-secondary text-white font-bold py-3 rounded-xl text-xs shadow-sm transition-colors tracking-wider"
              >
                Apply Filters
              </button>

              <button
                onClick={() => {
                  resetFilters();
                  setMobileFilterOpen(false);
                }}
                className="w-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold py-3 rounded-xl text-xs transition-colors"
              >
                Reset All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Product Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3 sm:gap-4 md:gap-5 items-stretch">
          {[...Array(14)].map((_, i) => (
            <div key={i} className="bg-slate-200/50 border border-slate-200/80 rounded-2xl h-[270px] animate-pulse"></div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="w-full h-[56vh] flex flex-col justify-center items-center text-center">
          <ShoppingBag size={28} strokeWidth={1}/>
          <h3 className="text-lg font-bold font-display text-slate-800 mt-4">No products match your filters</h3>
          <p className="text-slate-500 mt-2 text-sm">Try clearing your keyword query or resetting categories.</p>
          <button onClick={resetFilters} className="mt-6 px-6 py-2 border border-secondary text-secondary hover:bg-secondary/5 font-bold text-xs rounded-xl shadow-sm transition-all">Reset All Filters</button>
        </div>
      ) : (
        <>
         <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3 sm:gap-4 md:gap-5 items-stretch">
            {products.map(product => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-12">
              <button
                onClick={() => applyFilters(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 shadow-sm"
              >
              <ChevronLeft size={20} strokeWidth={1.5} />
              </button>

              {[...Array(totalPages)].map((_, index) => {
                const pageNum = index + 1;
                return (
                  <button
                    key={pageNum}
                    onClick={() => applyFilters(pageNum)}
                    className={`w-9 h-9 flex items-center justify-center border text-xs font-bold rounded-xl transition-all duration-200 ${currentPage === pageNum
                      ? 'border-secondary bg-secondary text-white'
                      : 'border-slate-200 bg-white text-slate-650 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                onClick={() => applyFilters(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 shadow-sm"
              >
                <ChevronRight size={20} strokeWidth={1.5} />
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default Products;
