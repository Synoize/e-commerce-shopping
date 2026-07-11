import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Heart, ShoppingCart, ShieldCheck, MessageSquare, Plus, Minus, Frown, ShoppingBag, Truck, MapPin, ChevronRight, ChevronDown, ChevronUp, Pen, PenLine, X } from 'lucide-react';
import { useProductStore } from '../store/useProductStore.js';
import { useAuthStore } from '../store/useAuthStore.js';
import { useCartStore } from '../store/useCartStore.js';
import SEO from '../components/SEO.jsx';
import { toast } from 'sonner';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import ProductCard from '../components/ProductCard.jsx';

const ProductDetails = () => {
  const { id } = useParams();
  const { product, fetchProductById, createProductReview, loading, products, fetchProducts } = useProductStore();
  const { user, wishlist, toggleWishlist } = useAuthStore();
  const { addToCart } = useCartStore();

  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Review form states
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);

  useEffect(() => {
    if (id) {
      fetchProductById(id).then(data => {
        if (data) {
          if (data.images && data.images.length > 0) {
            setActiveImage(data.images[0]);
          }
          if (data.category && data.category._id) {
            fetchProducts({ category: data.category._id });
          }
        }
      });
    }

    scrollTo(0, 0);
  }, [id]);

  if (loading && !product) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h3 className="text-xl font-bold">Product not found</h3>
        <Link to="/products" className="btn btn-primary mt-6 rounded-xl">Back to Shop</Link>
      </div>
    );
  }

  const relatedProducts = products.filter(p => p._id !== product._id).slice(0, 10);
  const isWishlisted = wishlist.includes(product._id);
  const outOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock < 10;

  const handleAddToCart = () => {
    addToCart(product, quantity);
    toast.success(`${quantity} ${product.name} added to cart`);
  };

  const handleWishlistToggle = async () => {
    if (!user) {
      toast.error('Please log in to manage your wishlist');
      return;
    }
    await toggleWishlist(product._id);
    if (isWishlisted) {
      toast.success('Removed from wishlist');
    } else {
      toast.success('Added to wishlist');
    }
  };

  const submitReviewHandler = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) {
      toast.error('Please add a comment for your review');
      return;
    }

    setSubmittingReview(true);
    try {
      await createProductReview(product._id, reviewRating, reviewComment);
      toast.success('Review submitted successfully');
      setReviewComment('');
      setReviewRating(5);
      setShowReviewForm(false);
      // Reload product details to show new review
      fetchProductById(product._id);
    } catch (err) {
      toast.error(err.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const userHasReviewed = product.reviews?.some(r => r.user === user?._id);

  const originalPrice = Math.round(product.price * 1.15);

  let orderDate;
  const orderedDate = orderDate ? new Date(orderDate) : new Date();

  // Fallback if date is invalid
  if (isNaN(orderedDate.getTime())) {
    return null;
  }

  const readyDate = new Date(orderedDate);
  readyDate.setDate(readyDate.getDate() + 1);

  const deliveryStart = new Date(orderedDate);
  deliveryStart.setDate(deliveryStart.getDate() + 3);

  const deliveryEnd = new Date(orderedDate);
  deliveryEnd.setDate(deliveryEnd.getDate() + 4);

  const formatDate = (date) =>
    date.toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
    });

  return (
    <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-12">
      <SEO
        title={product ? `${product.name} | AirBebin` : 'Product Details'}
        description={product
          ? `${product.name} - ${product.description.substring(0, 140)}...`
          : 'View detailed technical specifications, product pricing, and verified customer reviews.'
        }
        keywords={product
          ? `${product.name}, ${product.category?.name || 'gadgets'}, specs, buy ${product.name}`
          : 'premium gadgets, hardware specs, verified customer reviews'
        }
      />
      {/* Breadcrumbs */}
      <div className="flex items-center text-xs text-slate-400 mb-8 font-medium">
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <ChevronRight size={12} className="mx-2" />
        <Link to="/products" className="hover:text-primary transition-colors">Products</Link>
        <ChevronRight size={12} className="mx-2" />
        <span className="text-slate-500 truncate max-w-[200px]">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-12 items-start">
        {/* Left Column: Image Panels */}
        <div className='md:sticky md:top-32'>
          <div className="relative bg-white border rounded-3xl h-[300px] md:h-[440px] flex items-center justify-center shadow-sm overflow-hidden ">
            <img src={activeImage || product.images[0]} alt={product.name} className="h-full w-full object-contain" />

            <button
              onClick={handleWishlistToggle}
              className={`absolute top-3 sm:top-5 right-3 sm:right-5 p-3 bg-white rounded-full flex items-center justify-center transition-all ${isWishlisted
                ? 'text-red-500'
                : 'text-slate-400 hover:text-red-500'
                }`}
              title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
            >
              <Heart size={20} strokeWidth={1} fill={isWishlisted ? 'currentColor' : 'none'} />
            </button>
          </div>

          {product.images.length > 0 && (
            <div className="grid grid-cols-4 gap-3 sm:gap-4 mt-4">
              {product.images.map((img, i) => (
                <div
                  key={i}
                  onClick={() => setActiveImage(img)}
                  className={`h-20 bg-white border rounded-xl overflow-hidden cursor-pointer flex items-center justify-center transition-all ${(activeImage || product.images[0]) === img ? 'border-slate-500 bg-slate-500/5' : 'border-slate-200 hover:border-slate-300'
                    }`}
                >
                  <img src={img} alt={`${product.name} thumbnail ${i}`} className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Information Panel */}
        <div>
          <span className="text-[10px] text-secondary font-bold uppercase tracking-widest">{product.category?.name || 'Technology'}</span>
          <h1 className="text-xl sm:text-3xl font-bold font-display text-slate-800 mt-2">{product.name}</h1>

          {/* Ratings display */}
          <div className="flex items-center gap-1.5 mt-3 mb-6">
            <div className="flex items-center text-amber-500 gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={15}
                  fill={i < Math.round(product.ratings) ? 'currentColor' : 'none'}
                  color="currentColor"
                />
              ))}
            </div>
            <span className="text-slate-700 font-semibold text-sm ml-1">{product.ratings.toFixed(1)}</span>
            <span className="text-slate-500 text-xs ml-2">({product.numReviews} customer reviews)</span>
          </div>

          <div className="flex items-start gap-6 flex-col mb-6">
            <div className='text-white text-sm cursor-default'>
              {outOfStock ? (
                <span className="px-4 py-2 bg-red-500 rounded-full">Out of Stock</span>
              ) : isLowStock ? (
                <span className="px-4 py-2 bg-yellow-400 rounded-full">Only {product.stock} Left!</span>
              ) : (
                <span className="px-4 py-2 bg-green-600 rounded-full">Offer Sale</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="text-slate-900 font-bold text-2xl sm:text-3xl">
                ₹{product.price.toLocaleString('en-IN')}
              </div>

              <span className="text-slate-400 line-through text-sm">
                ₹{originalPrice.toLocaleString('en-IN')}
              </span>

              <span className="text-green-600 text-sm font-semibold ml-2">
                {Math.round(
                  ((originalPrice - product.price) / originalPrice) * 100
                )}% OFF
              </span>
            </div>


          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 md:mt-24">
            {/* Cart Interaction Controls */}
            {!outOfStock && (
              <div className="flex flex-col items-start justify-center gap-2">
                <span className="text-xs text-slate-500 uppercase tracking-wider">
                  Quantity:
                </span>

                <div className="flex items-center bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
                  <button
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    className="p-3 hover:bg-slate-50 text-slate-600 transition-colors"
                  >
                    <Minus size={16} strokeWidth={1} />
                  </button>

                  <span className="px-4 text-sm font-semibold text-slate-800">
                    {quantity}
                  </span>

                  <button
                    onClick={() =>
                      setQuantity((prev) => Math.min(product.stock, prev + 1))
                    }
                    className="p-3 hover:bg-slate-50 text-slate-600 transition-colors"
                  >
                    <Plus size={16} strokeWidth={1} />
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={handleAddToCart}
              className={`w-full sm:w-[240px] flex items-center justify-center gap-2 text-white font-bold text-sm px-10 py-3.5 rounded-xl transition-all duration-200 shadow-sm ${outOfStock ? 'border border-red-300 bg-red-50 text-red-500/95 opacity-70 cursor-not-allowed shadow-none' : 'bg-secondary hover:bg-secondary/95'
                }`}
              disabled={outOfStock}
            >
              {outOfStock ? <Frown size={16} /> : <ShoppingCart size={16} />}
              <span>{outOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
            </button>

          </div>

          <div className="space-y-3 rounded-xl border bg-white p-6">
            <details open className="group border-b pb-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm uppercase tracking-[0.16em] text-slate-900">
                Product Description
                <span className="transition duration-300 group-open:rotate-180">
                  <i data-lucide="chevron-down" className="w-5 h-5 stroke-[1]"></i>
                </span>
              </summary>
              <div className="pt-4 text-sm leading-6 text-slate-700">
                <p>{product.description}</p>
                <p className="mt-3">
                  If you choose a box option, its price is added to the final total and
                  stored with the order details.
                </p>
              </div>
            </details>

            <details className="group border-b pt-2 pb-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm uppercase tracking-[0.16em] text-slate-900">
                Replacement Policy
                <span className="transition duration-300 group-open:rotate-180">
                  <i data-lucide="chevron-down" className="w-5 h-5 stroke-[1]"></i>
                </span>
              </summary>

              <div className="pt-4 text-sm leading-6 text-slate-700">
                <p>
                  We do not offer returns for products once delivered. However, if you receive a damaged, defective, or incorrect item, a replacement request may be approved.
                </p>

                <p className='mt-3'>Replacement Conditions:</p>
                <ul className="list-disc mt-1 ml-4">
                  <li>Request must be raised within 48 hours of delivery.</li>
                  <li> A complete unboxing video is mandatory.</li>
                  <li> The video must clearly show the sealed package, opening process, and product condition.</li>
                  <li> Products damaged due to misuse, accidental damage, or normal wear and tear are not eligible.</li>
                </ul>

                <p className="mt-3 font-medium text-red-600">
                  Replacement requests without a valid unboxing video cannot be processed.
                </p>
              </div>
            </details>

            <details className="group pt-2">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm uppercase tracking-[0.16em] text-slate-900">
                Shipping & Packaging
                <span className="transition duration-300 group-open:rotate-180">
                  <i data-lucide="chevron-down" className="w-5 h-5 stroke-[1]"></i>
                </span>
              </summary>

              <div className="pt-4 text-sm leading-6 text-slate-700">
                <ul className='list-disc ml-4'>
                  <li> Orders are processed within 1-2 business days.</li>
                  <li> Secure and protective packaging is provided for all products.</li>
                  <li> Delivery timelines may vary depending on location.</li>
                  <li> Tracking details will be shared once the order is dispatched.</li>
                  <li> Free shipping may be available on eligible prepaid orders.</li>
                </ul>

                <p className="mt-3">
                  We strive to ensure every order reaches you safely and in excellent condition.
                </p>
              </div>
            </details>
          </div>

          <div className="max-w-2xl mx-auto pt-12 px-2 sm:p-12">
            <div className="flex items-center justify-between">
              {/* Ordered */}
              <div className="flex flex-col items-center text-center">
                <ShoppingBag size={28} strokeWidth={1} />
                <h4 className="mt-2 text-sm sm:text-lg font-medium text-slate-900">
                  Ordered
                </h4>
                <p className="text-[10px] sm:text-sm text-slate-600">
                  {formatDate(orderedDate)}
                </p>
              </div>

              <ChevronRight
                size={28}
                strokeWidth={1}
                className="text-slate-300"
              />

              {/* Order Ready */}
              <div className="flex flex-col items-center text-center">
                <Truck size={28} strokeWidth={1} />
                <h4 className="mt-2 text-sm sm:text-lg font-medium text-slate-900">
                  Order Ready
                </h4>
                <p className="text-[10px] sm:text-sm text-slate-600">
                  {formatDate(readyDate)}
                </p>
              </div>

              <ChevronRight
                size={28}
                strokeWidth={1}
                className="text-slate-300"
              />

              {/* Delivered */}
              <div className="flex flex-col items-center text-center">
                <MapPin size={28} strokeWidth={1} />
                <h4 className="mt-2 text-sm sm:text-lg font-medium text-slate-900">
                  Delivered
                </h4>
                <p className="text-[10px] sm:text-sm text-slate-600">
                  {formatDate(deliveryStart)} - {formatDate(deliveryEnd)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-12">
        <div className="flex items-center justify-between mb-6">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <MessageSquare
                size={18}
                strokeWidth={1}
                className="text-secondary"
              />
              <h2 className="text-lg sm:text-xl font-bold font-display text-slate-800">
                Customer Reviews
              </h2>
            </div>

            <span className="text-xs text-slate-500 mt-1">
              {product?.reviews?.length || 0}{" "}
              {product?.reviews?.length === 1 ? "Review" : "Reviews"}
            </span>
          </div>

          <button
            onClick={() => setShowReviewForm(!showReviewForm)}
            className="text-sm sm:text-base flex gap-2 font-display text-slate-800 hover:underline transition"
          >
            <PenLine size={18} /> <span className='hidden sm:inline'>Write a Review</span>
          </button>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6 sm:gap-12 items-start min-h-[48vh] max-h-[68vh] overflow-y-auto">
          {/* Reviews List */}
          <div className="max-h-[450px] overflow-y-auto pr-2 space-y-4">
            {product.reviews.length === 0 ? (
              <p className="text-slate-500 text-sm italic py-4">No reviews yet for this product. Be the first to share your thoughts!</p>
            ) : (
              product.reviews.map((rev) => (
                <div key={rev._id} className="border-b border-slate-100 pb-4 last:border-b-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-sm text-slate-800">{rev.name}</h4>
                    <span className="text-xs text-slate-500">{new Date(rev.createdAt).toLocaleDateString()}</span>
                  </div>

                  <div className="flex text-amber-500 gap-0.5 mt-1 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={11}
                        fill={i < rev.rating ? 'currentColor' : 'none'}
                        color="currentColor"
                      />
                    ))}
                  </div>

                  <p className="text-slate-600 text-sm leading-relaxed">{rev.comment}</p>
                </div>
              ))
            )}
          </div>

          {/* Add Review Panel */}
          {showReviewForm && (
            <div className="mt-4 border border-slate-200 bg-white p-6 rounded-2xl shadow-sm">

              {/* Header */}
              <div className="flex items-center justify-between mb-5 pb-3 border-b">
                <h3 className="text-lg font-bold font-display text-slate-800">
                  Write a Review
                </h3>

                <button
                  onClick={() => setShowReviewForm(false)}
                  className="text-sm text-slate-400 hover:text-slate-700"
                >
                   <X size={18} />
                </button>
              </div>

              {user ? (
                userHasReviewed ? (
                  <div className="bg-secondary/5 border border-secondary/10 rounded-xl p-4 text-sm text-slate-600">
                    You have already submitted a review for this product.
                  </div>
                ) : (
                  <form onSubmit={submitReviewHandler} className="space-y-5">

                    {/* Rating */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Rate this product
                      </label>

                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            type="button"
                            key={star}
                            onClick={() => setReviewRating(star)}
                            className="transition-transform hover:scale-110"
                          >
                            <Star
                              size={28}
                              className={
                                star <= reviewRating
                                  ? "fill-yellow-400 text-yellow-400"
                                  : "text-slate-300"
                              }
                            />
                          </button>
                        ))}
                      </div>

                      {reviewRating > 0 && (
                        <p className="text-xs text-slate-500 mt-2">
                          {{
                            1: "Terrible",
                            2: "Poor",
                            3: "Average",
                            4: "Very Good",
                            5: "Excellent",
                          }[reviewRating]}
                        </p>
                      )}
                    </div>

                    {/* Comment */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Your Review
                      </label>

                      <textarea
                        rows={4}
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Share your experience with this product..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-secondary focus:bg-white resize-none"
                      />
                    </div>

                    {/* Submit */}
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className={`w-full h-12 rounded-2xl font-semibold text-sm transition-all ${submittingReview
                          ? "bg-slate-300 text-white cursor-not-allowed"
                          : "bg-secondary hover:bg-secondary/90 text-white"
                        }`}
                    >
                      {submittingReview ? (
                        <div className="spinner mx-auto"></div>
                      ) : (
                        "Submit Review"
                      )}
                    </button>
                  </form>
                )
              ) : (
                <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-4 text-sm text-slate-600 leading-relaxed">
                  Please{" "}
                  <Link
                    to="/login"
                    className="text-secondary hover:underline font-semibold"
                  >
                    login
                  </Link>{" "}
                  to submit a review.
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Related Products Section */}
      <section className="mt-12">
        <h2 className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <ShoppingBag
              size={18}
              strokeWidth={1}
              className="text-secondary"
            />
            <span className="text-lg sm:text-xl font-bold font-display text-slate-800">
              Related Products
            </span>
          </div>

          <span className="text-xs text-slate-500 font-normal">
            {relatedProducts.length === 1 ? 'Product' : 'Products'} ({relatedProducts.length || 0})
          </span>
        </h2>

        {loading ? (
          <Swiper
            modules={[Navigation]}
            navigation
            spaceBetween={16}
            breakpoints={{
              320: {
                slidesPerView: 2,
              },
              390: {
                slidesPerView: 2.3,
              },
              640: {
                slidesPerView: 3.5,
              },
              768: {
                slidesPerView: 4.2,
              },
              1024: {
                slidesPerView: 5.2,
              },
              1280: {
                slidesPerView: 6.8,
              },
              1440: {
                slidesPerView: 7.2,
              },
              1620: {
                slidesPerView: 10,
              },
            }}
            className="hidden md:block mt-8 use-slider"
          >
            {[...Array(10)].map((_, i) => (
              <SwiperSlide key={i}>
                <div className="bg-slate-100 rounded-xl sm:rounded-2xl h-[270px] animate-pulse"></div>
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          <Swiper
            modules={[Navigation, Autoplay]}
            navigation
            autoplay={{
              delay: 4000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            loop
            spaceBetween={16}
            breakpoints={{
              320: {
                slidesPerView: 2,
              },
              390: {
                slidesPerView: 2.3,
              },
              640: {
                slidesPerView: 3.5,
              },
              768: {
                slidesPerView: 4.2,
              },
              1024: {
                slidesPerView: 5.2,
              },
              1280: {
                slidesPerView: 6.8,
              },
              1440: {
                slidesPerView: 7.2,
              },
              1620: {
                slidesPerView: 10,
              },
            }}
            className="hidden md:block mt-8 use-slider"
          >
            {relatedProducts?.length > 0 ? (
              relatedProducts.map((product) => (
                <SwiperSlide key={product._id}>
                  <ProductCard product={product} />
                </SwiperSlide>
              ))
            ) : (
              <div className="flex items-center justify-center h-64 text-slate-500">
                No products found
              </div>
            )}

          </Swiper>
        )}
      </section>

    </div>
  );
};

export default ProductDetails;
