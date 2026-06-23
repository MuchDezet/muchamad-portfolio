"use client";

import { useState, useEffect } from "react";
import Loader from "@/app/components/frontweb/Loader";
import Hero from "@/app/components/frontweb/Hero";
import Creation from "@/app/components/frontweb/Creation";
import Craz from "@/app/components/frontweb/Craz";
import Notif from "@/app/components/frontweb/Notif"; // <-- Import komponen Notif WebGL Anda
import { AnimatePresence } from "framer-motion";

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);

  // Efek kelas atas: Mengunci scroll body selama loader aktif
  useEffect(() => {
    let safetyTimer: ReturnType<typeof setTimeout>;

    if (isLoading) {
      document.body.style.overflow = "hidden";
      // Opsional: mencegah scroll di mobile (Safari iOS)
      document.body.style.position = "fixed";
      document.body.style.width = "100%";

      // Fallback: Jika loader macet di perangkat mobile, paksa selesai setelah 7 detik
      safetyTimer = setTimeout(() => {
        setIsLoading(false);
      }, 7000);
    } else {
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.width = "";
    }

    // Cleanup function
    return () => {
      clearTimeout(safetyTimer);
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.width = "";
    };
  }, [isLoading]);

  return (
    <main className="flex flex-col flex-1 bg-white overflow-x-clip" style={{ width: "100%" }}>
      {/* ── INTERSEPSI MOBILE & WEBGL OVERLAY (AWWWARDS STYLE) ── */}
      {/* Komponen ini otomatis mendeteksi device, jika mobile ia akan menutupi Loader & konten lainnya */}
      <Notif />

      {/* ── TAMPILKAN LOADER ── */}
      <AnimatePresence mode="wait">
        {isLoading && <Loader onComplete={() => setIsLoading(false)} />}
      </AnimatePresence>

      {/* ── HERO SECTION ── */}
      {/* Teruskan prop isLoading agar Hero tahu kapan harus memulai animasinya */}
      <Hero isLoading={isLoading} />

      {/* ── KONTEN LAINNYA ── */}
      {/* Konten di bawah Hero bisa tetap dirender, 
          mereka hanya tidak akan terlihat sampai user bisa men-scroll */}
      <Creation />
      <Craz />
    </main>
  );
}