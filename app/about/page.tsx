"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import About from "@/app/components/page/About";
import Aboutv2 from "@/app/components/page/Aboutv2";

export default function AboutPage() {
  // Paksa scroll ke atas ketika komponen ini dimuat
  useEffect(() => {
    const scrollToTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };
    
    // Panggil langsung, dan beri jeda untuk menimpa mekanisme restore browser
    scrollToTop();
    const t1 = setTimeout(scrollToTop, 100);
    const t2 = setTimeout(scrollToTop, 500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] as const }}
      className="flex flex-col flex-1"
    >
      <About />
      <Aboutv2 />
    </motion.main>
  );
}
