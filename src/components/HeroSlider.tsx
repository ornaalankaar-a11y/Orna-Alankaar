import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { motion } from "framer-motion";
import { heroSlides } from "../data/products";

export function HeroSlider() {
  return (
    <section className="relative bg-gradient-to-b from-[#F8ECEE] to-[#EFE6EA] overflow-hidden py-16 md:py-24">

      {/* Progress Bar */}
      <div id="progress" className="absolute top-0 left-0 h-1 bg-[#C8957B] w-0 z-50 animate-progress"></div>

      {/* Sparkles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <span 
            key={i} 
            className="absolute w-1 h-1 bg-yellow-300 rounded-full opacity-60 animate-sparkle"
            style={{ top: `${Math.random()*100}%`, left:`${Math.random()*100}%`, animationDelay:`${i*0.4}s` }}
          ></span>
        ))}
      </div>

      <div className="container mx-auto px-4 md:px-6 grid md:grid-cols-2 gap-10 items-center relative z-10">

        {/* Left Static Content */}
        <motion.div
          initial={{opacity:0, x:-40}}
          animate={{opacity:1, x:0}}
          transition={{duration:.8}}
          className="space-y-5"
        >
          <span className="text-sm text-[#A35369] font-semibold flex items-center gap-2">
            ✨ New Collection Launched
          </span>

          <motion.h1 
            key="text-slide"
            initial={{opacity:0, y:25}}
            animate={{opacity:1,y:0}}
            transition={{duration:.9}}
            className="text-4xl md:text-6xl font-bold text-[#5A2E33]"
          >
            Exquisite <span className="text-[#A35369]">Traditional</span> Jewelry
          </motion.h1>

          <p className="text-gray-700 max-w-md">
            South Indian handpicked jewelry designed elegantly with temple aesthetics.
          </p>

          <div className="flex gap-4">
            <button className="px-6 py-3 bg-gradient-to-r from-[#B56576] to-[#D5A5B4] 
              text-white rounded-lg shadow-lg animate-glow hover:scale-105 duration-300">
              Shop Collection →
            </button>

            <button className="px-6 py-3 border border-[#B56576] text-[#B56576] rounded-lg hover:bg-[#B5657614] duration-300">
              View Bridal Sets
            </button>
          </div>

          {/* Stats */}
          <div className="flex gap-8 mt-6 text-gray-800">
            <div><h3 className="text-2xl font-bold text-[#B56576]">5000+</h3><p className="text-sm">Customers</p></div>
            <div><h3 className="text-2xl font-bold text-[#B56576]">500+</h3><p className="text-sm">Designs</p></div>
            <div><h3 className="text-2xl font-bold text-[#B56576]">10+</h3><p className="text-sm">Years</p></div>
          </div>
        </motion.div>

        {/* Right image slider only */}
        <div className="relative flex justify-center">
          <Swiper
            modules={[Autoplay, Pagination]}
            autoplay={{ delay: 5000 }}
            pagination={{ clickable: true }}
            className="w-full max-w-[550px] rounded-3xl overflow-hidden relative"
          >
          {heroSlides.map((slide) => (
            <SwiperSlide key={slide.id}>
              <div className="relative">

                {/* Jewelry Image with Shine */}
                <img 
                  src={slide.image} 
                  alt="Jewelry"
                  className="w-full rounded-3xl shadow-xl object-cover shine-effect"
                />

                <span className="absolute top-4 left-4 bg-white px-4 py-2 rounded-full shadow text-sm">
                  🔥 50% Off First Order
                </span>

                <span className="absolute bottom-4 right-4 bg-[#D6C79A] px-4 py-2 text-sm rounded-full shadow text-gray-900">
                  Premium Quality ✨
                </span>

              </div>
            </SwiperSlide>
          ))}
          </Swiper>
        </div>
      </div>

      {/* CSS Animations */}
      <style>{`
      @keyframes progressAnim {0%{width:0} 100%{width:100%}}
      .animate-progress{animation:progressAnim 5s linear infinite;}

      @keyframes sparkleMove{0%{transform:translateY(0);}100%{transform:translateY(-100vh);opacity:0;}}
      .animate-sparkle{animation:sparkleMove 6s linear infinite;}

      @keyframes glowPulse{0%,100%{box-shadow:0 0 5px #eab8c4} 50%{box-shadow:0 0 20px #eab8c4}}
      .animate-glow{animation:glowPulse 2s infinite;}

      @keyframes shine {
        0% { background-position:-200px; }
        100% { background-position:200px; }
      }
      .shine-effect{
        position:relative;
        overflow:hidden;
      }
      .shine-effect::after{
        content:"";
        position:absolute; top:0; left:-200px;
        width:60%; height:100%;
        background:linear-gradient(120deg, transparent, rgba(255,255,255,.6), transparent);
        animation:shine 3s infinite;
      }
      `}</style>
    </section>
  );
}
