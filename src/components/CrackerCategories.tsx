import { Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useCategories } from "../hooks/useCategories";
import { useProducts } from "../hooks/useProducts";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

function SkeletonCard() {
  return (
    <div className="w-28 h-28 md:w-32 md:h-32 rounded-full bg-gray-300 dark:bg-zinc-800 animate-pulse" />
  );
}

export function CrackerCategories() {
  const { categories, loading } = useCategories();
  const { products } = useProducts();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
  }, []);

  const getCount = (id: string) => products.filter((p) => p.category_id === id).length;

  return (
    <section className="py-14 bg-gradient-to-b from-yellow-50 to-white dark:from-zinc-900 dark:to-zinc-950">
      <div className="container mx-auto px-6 flex justify-between items-center mb-10">
        <motion.h2 
          initial={{opacity:0,y:20}} 
          animate={{opacity:1,y:0}} 
          className="text-3xl md:text-4xl font-bold"
        >
          Shop By Category
        </motion.h2>

        <Link 
          to="/buy-cracker-online"
          className="text-primary-orange hover:text-primary-red font-semibold transition"
        >
          View All →
        </Link>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="flex gap-4 overflow-x-auto px-6 pb-3 scrollbar-hide">
          {[...Array(10)].map((_,i)=> <SkeletonCard key={i}/>)}
        </div>
      )}

      {/* Categories List */}
      {!loading && categories.length > 0 && (
        <motion.div
          initial="hidden"
          animate="show"
          variants={{ hidden:{opacity:0}, show:{opacity:1,transition:{staggerChildren:0.06}}}}
          className={`
            ${isMobile 
              ? "flex gap-5 overflow-x-auto scrollbar-hide px-4 pb-3" 
              : "grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-8 place-items-center px-4 md:px-0"
            }
          `}
        >
          {categories.map(cat => (
            <motion.div
              key={cat.id}
              variants={{ hidden:{opacity:0,y:30}, show:{opacity:1,y:0} }}
              whileHover={{scale:1.15}}
              className="relative group text-center"
            >
              <Link to={`/buy-cracker-online?category=${encodeURIComponent(cat.name.toLowerCase())}`}>

                {/* Bigger Circle */}
                {/* Category Circle */}
<div 
  className="
    w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36 
    rounded-full border-2 border-yellow-400 
    overflow-hidden mx-auto flex items-center justify-center 
    relative transition-all duration-500
    group-hover:shadow-[0_0_20px_6px_rgba(255,200,0,0.9)]
    group-hover:border-yellow-300
  "
>
  <img 
    src={cat.image_url ? `/assets/img/categories/${cat.image_url}` : `/assets/img/logo/logo_2.png`}
    alt={cat.name}
    className="
      w-full h-full object-contain p-3
      transition-all duration-500 group-hover:scale-125
    "
  />

  {/* Hover Overlay INSIDE circle only */}
  <div 
    className="
      absolute inset-0 rounded-full bg-black/65 
      opacity-0 group-hover:opacity-100 
      flex flex-col items-center justify-center 
      text-white text-sm font-semibold 
      transition duration-500
    "
  >
    {cat.name}
    <p className="text-xs text-yellow-300 mt-1">
      {getCount(cat.id)} items
    </p>
  </div>
</div>

                {/* Visible text in mobile under circle */}
                {isMobile && (
                  <div className="mt-2">
                    <p className="text-xs sm:text-sm font-bold">{cat.name}</p>
                    <span className="text-primary-orange text-[10px]">
                      {getCount(cat.id)} items
                    </span>
                  </div>
                )}
              </Link>
            </motion.div>
          ))}
        </motion.div>
      )}
    </section>
  );
}
