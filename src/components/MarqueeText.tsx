import { useState, useEffect } from "react";

export function MarqueeText() {
  const messages = [
    "✨ Free Shipping on Orders Above ₹999 | Use Code: ORNA10 for 10% Off ✨",
  ];

  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  // Check screen size on mount & resize
  useEffect(() => {
    const checkScreenSize = () => setIsMobile(window.innerWidth < 768);
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // Cycle messages every 3 seconds in mobile view
  useEffect(() => {
    if (isMobile) {
      const interval = setInterval(() => {
        setCurrentMessageIndex((prevIndex) => (prevIndex + 1) % messages.length);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isMobile]);

  return (
    <div className="bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 text-white py-1 overflow-hidden">
      {isMobile ? (
        <div className="text-center font-semibold animate-fadeInOut text-xs sm:text-sm md:text-base lg:text-lg"
          dangerouslySetInnerHTML={{ __html: messages[currentMessageIndex] }}
          style={{ transition: "opacity 0.5s ease-in-out" }}
        ></div>
      ) : (
        <div className="whitespace-nowrap flex space-x-4 animate-marquee text-xs sm:text-sm md:text-base lg:text-lg">
          {messages.map((message, index) => (
            <span key={index} className="mx-4" dangerouslySetInnerHTML={{ __html: message }}></span>
          ))}
        </div>
      )}
    </div>
  );
}
