"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import Jurnals from "@/app/components/page/Jurnals";

export default function JurnalsPage() {
  useEffect(() => {
    // Signal the fixed Nav to switch to dark / inverted colors on this light page.
    document.documentElement.dataset.navTheme = "light";
    window.dispatchEvent(new Event("nav-theme-change"));

    return () => {
      delete document.documentElement.dataset.navTheme;
      window.dispatchEvent(new Event("nav-theme-change"));
    };
  }, []);

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] as const }}
      className="flex flex-col flex-1"
    >
      <Jurnals />
    </motion.main>
  );
}
