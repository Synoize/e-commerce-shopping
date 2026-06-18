import React, { useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Star, Quote } from 'lucide-react';

import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

const TestimonialVideo = () => {
  const swiperRef = useRef(null);
  const videoRefs = useRef([]);

  const [playingIndex, setPlayingIndex] = useState(null);
  const [muted, setMuted] = useState(true);

  const reviewVideos = [
    {
      id: 1,
      videoUrl: "https://bigbrandsindia.com/assets/images/uploads/ugcs/demo.mp4",
    },
    {
      id: 2,
      videoUrl: "https://bigbrandsindia.com/assets/images/uploads/ugcs/demo.mp4",
    },
    {
      id: 3,
      videoUrl: "https://bigbrandsindia.com/assets/images/uploads/ugcs/demo.mp4",
    },
    {
      id: 4,
      videoUrl: "https://bigbrandsindia.com/assets/images/uploads/ugcs/demo.mp4",
    },
    {
      id: 5,
      videoUrl: "https://bigbrandsindia.com/assets/images/uploads/ugcs/demo.mp4",
    },
     {
      id: 6,
      videoUrl: "https://bigbrandsindia.com/assets/images/uploads/ugcs/demo.mp4",
    },
  ];

  const togglePlay = (index) => {
    const video = videoRefs.current[index];

    if (!video) return;

    // Pause all videos
    videoRefs.current.forEach((v, i) => {
      if (v && i !== index) {
        v.pause();
      }
    });

    if (video.paused) {
      video.play();
      setPlayingIndex(index);
      swiperRef.current?.autoplay?.stop();
    } else {
      video.pause();
      setPlayingIndex(null);
      swiperRef.current?.autoplay?.start();
    }
  };

  const toggleMute = () => {
    const newMute = !muted;
    setMuted(newMute);

    videoRefs.current.forEach((video) => {
      if (video) {
        video.muted = newMute;
      }
    });
  };

  return (
    <section className="max-w-[1920px] mx-auto sm:px-6 lg:px-10 sm:py-8">
      <div className="text-center mb-10 px-4">
        <h2 className="text-lg sm:text-3xl font-semibold font-display text-slate-800">Tested by Creators</h2>
        <p className="text-slate-500 mt-1 text-xs sm:text-sm">See why tech enthusiasts and workspace designers choose AirBebin</p>
      </div>

      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        onSwiper={(swiper) => (swiperRef.current = swiper)}
        navigation
        pagination={{ clickable: true }}
        loop={true}
        watchOverflow={true}
        spaceBetween={20}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        breakpoints={{
          320: {
            slidesPerView: 1.2,
            centeredSlides: true,
          },
          480: {
            slidesPerView: 1.4,
            centeredSlides: true,
          },
          640: {
            slidesPerView: 2.2,
            centeredSlides: false,
          },
          768: {
            slidesPerView: 3,
            centeredSlides: false,
          },
          1024: {
            slidesPerView: 4,
            centeredSlides: false,
          },
          1280: {
            slidesPerView: 5,
            centeredSlides: false,
          },
        }}
        className="use-slider"
      >
        {reviewVideos.map((video, index) => (
          <SwiperSlide key={video.id}>
            <div
              className="relative h-[360px] sm:h-96 rounded-xl overflow-hidden bg-black/10 cursor-pointer group"
              onClick={() => togglePlay(index)}
            >
              <video
                ref={(el) => (videoRefs.current[index] = el)}
                src={video.videoUrl}
                loop
                muted={muted}
                playsInline
                className="w-full h-full object-cover"
                onMouseEnter={() => swiperRef.current?.autoplay?.stop()}
                onMouseLeave={() => {
                  if (playingIndex === null) {
                    swiperRef.current?.autoplay?.start();
                  }
                }}
              />

              {/* Controls */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between z-10">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePlay(index);
                  }}
                  className="w-8 h-8 rounded-full bg-black/50 backdrop-blur flex items-center justify-center text-white transition"
                >
                  {playingIndex === index ? (
                    <Pause size={12} strokeWidth={1} />
                  ) : (
                    <Play size={12} strokeWidth={1} />
                  )}
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMute();
                  }}
                  className="w-8 h-8 rounded-full bg-black/50 backdrop-blur flex items-center justify-center text-white transition"
                >
                  {muted ? (
                    <VolumeX size={12} strokeWidth={1} />
                  ) : (
                    <Volume2 size={12} strokeWidth={1} />
                  )}
                </button>
              </div>

              {playingIndex !== index && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <span className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center text-white shadow-lg">
                    <Play
                      size={16}
                      fill="currentColor"
                    />
                  </span>
                </div>
              )}
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
};

export default TestimonialVideo;
