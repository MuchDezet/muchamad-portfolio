"use client";

import { useState, useEffect } from "react";
import Menu from "./Menu";

export default function MenuController() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener("open-menu", handleOpen);
    return () => window.removeEventListener("open-menu", handleOpen);
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("menu-state-change", { detail: { isOpen } }));
  }, [isOpen]);

  return <Menu isOpen={isOpen} onClose={() => setIsOpen(false)} />;
}
