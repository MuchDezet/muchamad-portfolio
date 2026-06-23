"use client";

import { useEffect } from "react";
import Services from "@/app/components/page/Services";

export default function ServicesPage() {
  useEffect(() => {
    document.documentElement.dataset.navTheme = "light";
    window.dispatchEvent(new Event("nav-theme-change"));

    return () => {
      delete document.documentElement.dataset.navTheme;
      window.dispatchEvent(new Event("nav-theme-change"));
    };
  }, []);

  return <Services />;
}
