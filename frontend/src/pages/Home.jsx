import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, Award, Sparkles, Truck, ShieldCheck, RefreshCw, MessageSquare } from 'lucide-react';
import { useProductStore } from '../store/useProductStore.js';
import ProductCard from '../components/ProductCard.jsx';
import TestimonialVideo from '../components/TestimonialVideo.jsx';
import SEO from '../components/SEO.jsx';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const Home = () => {
  const navigate = useNavigate();
  const { products, categories, fetchProducts, fetchCategories, loading } = useProductStore();


  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  const featured = products.filter(p => p.isFeatured).slice(0, 10);
  const bestSellers = products.filter(p => p.isBestSeller).slice(0, 10);

  // Hero Slider Data
  const slides = [
    {
      image: 'https://imgs.search.brave.com/XAEU-lPhOxaE3Q9iQIVxlB1kd-SarseQFDT6vp1tZ4A/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9tZWRp/YS5nZXR0eWltYWdl/cy5jb20vaWQvMjE4/NDIzMTk2NC9waG90/by9tYW4tcHVyY2hh/c2luZy1zaG9lcy1v/bi1hbi1vbmxpbmUt/c2hvcC5qcGc_cz02/MTJ4NjEyJnc9MCZr/PTIwJmM9dnBYQ20w/dkJFeS1jS2hMNTRo/Qlgxa1c3bUttTmhm/RWRCNjB2anQxVjU5/UT0',
      link: '/products?search=acousticmax'
    },
    {
      image: 'https://imgs.search.brave.com/7PiKAQWBXH-tHOkOpErL6yIJLhtlwZosGdMsOXF0kz4/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9zdGF0/aWMudmVjdGVlenku/Y29tL3N5c3RlbS9y/ZXNvdXJjZXMvdGh1/bWJuYWlscy8wMTAv/MjI3LzU5OS9zbWFs/bC9vbmxpbmUtc2hv/cHBpbmctd2l0aC1h/LXRhYmxldC1yZWQt/d29tZW4tcy1kcmVz/cy1vbi10aGUtZS1j/b21tZXJjZS13ZWIt/cGFnZS1waG90by5q/cGc',
      link: '/products?search=nexa'
    },
    {
      image: 'https://imgs.search.brave.com/InL62-T4-mgDyTdVUTh2XfAXKu_U0X6q1_vPjVhDwis/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9jZG4x/LnZvZ2VsLmRlL1kz/WTNZOTNMVXpLOVpT/RVYwa19XaVRJbVNO/VT0vNTY4eDMyMC9z/bWFydC9maWx0ZXJz/OmZvcm1hdChqcGcp/OnF1YWxpdHkoODAp/L3A3aS52b2dlbC5k/ZS93Y21zL2U3LzBh/L2U3MGE1M2M1Mzk3/MzVmNWRlOTRiZjQz/ZmFjNTA2MGY0L2Fk/b2Jlc3RvY2stMTA0/NTc0NDY3MS1yYXRj/aGFkYXBvcm4tc29j/aWFsLWNvbW1lcmNl/LTk5Nng1NjB2MS5q/cGVn',
      link: '/products?search=chronos'
    }
  ];

  return (
    <div className="w-full">
      <SEO
        title="Home | Premium Tech Store"
        description="Welcome to AirBebin. Discover top-rated active noise cancellation headphones, flagships mobile devices, and AMOLED smartwatches. Secure payment & fast delivery."
        keywords="premium gadgets, best headphones, sound acoustics, smartwatches, flagship mobile, electronics online"
      />
      {/* Search Engine Primary Header (visually hidden but fully accessible to crawl indexers) */}
      <h1 className="sr-only">AirBebin - Shop Premium Acoustics, Mobile Flagships & Smart Wear</h1>

      {/* Hero Slider Section */}
      <section className="relative h-[200px] sm:h-[70vh] w-full sm:bg-accent hero-swiper-slider">
        <Swiper
          modules={[Navigation, Pagination, Autoplay]}
          spaceBetween={0}
          slidesPerView={1}
          navigation
          pagination={{ clickable: true }}
          autoplay={{ delay: 6000, disableOnInteraction: false }}
          loop={true}
          className="h-full w-full"
        >
          {slides.map((slide, index) => (
            <SwiperSlide key={index} className="relative w-full h-full pt-4 px-4 sm:p-0">
              <Link to={slide.link}>
                <img src={slide.image} alt={slide.title} className='w-full h-full object-cover rounded-lg sm:rounded-none' />
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* Categories Section */}
      <section className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
        <div className="text-center mb-10">
          <h2 className="text-lg sm:text-3xl font-semibold font-display text-slate-800">Explore Categories</h2>
          <p className="text-slate-500 mt-1 text-xs sm:text-sm">Curated gadgets matching your workflow and lifestyle</p>
        </div>
        {categories?.length > 0 ? (
          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-4 ">
            {categories.map((cat) => (
              <button
                key={cat._id}
                onClick={() => navigate(`/products?category=${cat._id}`)}
                className="group flex flex-col items-center text-center"
              >
                {/* Category Image */}
                <div className="relative w-20 h-20 md:min-w-40 md:min-h-40 rounded-full bg-slate-100 overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                {/* Category Name */}
                <h3 className="mt-3 text-xs sm:text-sm font-medium text-slate-800 transition-colors line-clamp-2">
                  {cat.name}
                </h3>
              </button>
            ))}
          </div>
        ) : (
          <div className="py-10 text-center">
            <p className="text-slate-500">No categories found.</p>
          </div>
        )}
      </section>

      {/* Best Sellers Section */}
      <section className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 sm:py-8">
        <div className="flex items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-lg sm:text-3xl font-semibold font-display text-slate-800">Best Sellers</h2>
            <p className="text-slate-500 mt-1 text-xs sm:text-sm">Our most popular items backed by user reviews</p>
          </div>
          <Link to="/products?isBestSeller=true" className="px-4 py-2 border text-slate-700 rounded-full text-xs text-nowrap sm:text-sm hover:scale-95 transition duration-300">View All</Link>
        </div>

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
            {bestSellers?.length > 0 ? (
              bestSellers.map((product) => (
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

      {/* Featured Products Section */}
      <section className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
        <div className="flex items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-lg sm:text-3xl font-semibold font-display text-slate-800">Featured Gadgets</h2>
            <p className="text-slate-500 mt-1 text-xs sm:text-sm">Stunning designs handpicked for creators</p>
          </div>
          <Link to="/products?isFeatured=true" className="px-4 py-2 border text-slate-700 rounded-full text-xs text-nowrap sm:text-sm hover:scale-95 transition duration-300">View All</Link>
        </div>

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
            {featured?.length > 0 ? (
              featured.map((product) => (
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

      {/* Testimonial Video Section */}
      <TestimonialVideo />

      {/* Trust Badges Bar */}
      <section className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:pb-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 cursor-default">

          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white hover:shadow-sm transition-all duration-300">
            <span className="text-secondary flex-shrink-0">
              <Truck size={32} strokeWidth={1} />
            </span>
            <div className="text-center sm:text-left">
              <p className="font-semibold text-sm text-slate-800">
                Free Express Delivery
              </p>
              <p className="text-xs text-slate-500 mt-1">
                On all orders above ₹999 across India
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white hover:shadow-sm transition-all duration-300">
            <span className="text-secondary flex-shrink-0">
              <ShieldCheck size={32} strokeWidth={1} />
            </span>
            <div className="text-center sm:text-left">
              <p className="font-semibold text-sm text-slate-800">
                Secure Checkouts
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Fully encrypted SSL transactions
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white hover:shadow-sm transition-all duration-300">
            <span className="text-secondary flex-shrink-0">
              <RefreshCw size={32} strokeWidth={1} />
            </span>
            <div className="text-center sm:text-left">
              <p className="font-semibold text-sm text-slate-800">
                Instant Cancellation
              </p>
              <p className="text-xs text-slate-500 mt-1">
                100% refund window for 15 minutes
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white hover:shadow-sm transition-all duration-300">
            <span className="text-secondary flex-shrink-0">
              <MessageSquare size={32} strokeWidth={1} />
            </span>
            <div className="text-center sm:text-left">
              <p className="font-semibold text-sm text-slate-800">
                24/7 Premium Support
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Instant chat & telephone assistance
              </p>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
};

export default Home;
