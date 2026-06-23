"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";

export default function Loader({ onComplete }: { onComplete: () => void }) {
  const counterRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const tl = gsap.timeline();
    const counter = { value: 0 };

    // Animasi progress yang sangat halus (menggunakan referensi langsung untuk performa 60fps+)
    tl.to(counter, {
      value: 100,
      duration: 2.8,
      ease: "power2.inOut",
      onUpdate: () => {
        const val = Math.round(counter.value);
        if (counterRef.current) {
          counterRef.current.innerText = val.toString();
        }
        if (progressBarRef.current) {
          progressBarRef.current.style.width = `${val}%`;
        }
        if (imgRef.current) {
          // Animasi masking elegan dari bawah ke atas dan zoom-out yang sangat subtle
          imgRef.current.style.clipPath = `inset(${100 - counter.value}% 0 0 0)`;
          imgRef.current.style.transform = `scale(${1.05 - (counter.value * 0.0005)})`;
        }
      },
      onComplete: () => {
        // Jeda elegan sebelum crossfade ke Hero
        setTimeout(() => {
          onComplete();
        }, 400);
      }
    });
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center pointer-events-none">

      {/* ── BACKGROUND YANG SELARAS DENGAN HERO ── */}
      {/* Hanya background dan elemen UI yang fade out, sehingga gambar utama tetap terlihat saat pindah ke Hero */}
      <motion.div
        className="absolute inset-0 bg-[#0e100f] z-0"
        exit={{ opacity: 0, transition: { duration: 1.0, ease: "easeInOut" } }}
      >
        {/* Glow ambient merah/pink yang matching dengan WebGL Hero */}
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] rounded-full blur-[100px] opacity-20"
          style={{ background: "radial-gradient(circle, #880808 0%, #F3CFC6 50%, transparent 80%)" }}
          initial={{ scale: 0.8 }}
          animate={{ scale: 1, transition: { duration: 2, ease: "easeOut" } }}
        />

        {/* Grain overlay yang persis sama dengan Hero */}
        <div
          className="absolute inset-0 pointer-events-none mix-blend-screen opacity-30"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23g)' opacity='1'/%3E%3C/svg%3E")`,
            backgroundSize: "220px 220px"
          }}
        />
      </motion.div>

      {/* ── ELEMEN GAMBAR HERO YANG AKAN BERTANSISI (SHARED LAYOUT) ── */}
      <motion.div
        layoutId="hero-wordmark"
        className="relative z-10 w-[90%] max-w-[700px] flex justify-center items-center"
        transition={{ layout: { duration: 1.2, ease: [0.76, 0, 0.24, 1] as const } }}
      >
        <div className="w-full relative overflow-hidden flex justify-center" style={{ height: 'auto' }}>
          <img
            ref={imgRef}
            src="/img/photo/hero.png"
            alt="Craz"
            className="w-full h-auto object-contain opacity-90"
            style={{
              clipPath: `inset(100% 0 0 0)`, // Dimulai tertutup rapat dari bawah
              transform: `scale(1.05)`, // Sedikit membesar di awal
              willChange: "clip-path, transform" // Optimasi rendering browser
            }}
          />
        </div>
      </motion.div>

      {/* ── PROGRESS UI YANG MINIMALIS ── */}
      <motion.div
        className="absolute bottom-[10%] w-full flex flex-col items-center justify-center text-[#f0ede8] z-20"
        exit={{ opacity: 0, y: 15, transition: { duration: 0.8, ease: "easeOut" } }}
      >
        {/* Counter Minimalis */}
        <div className="flex items-start mb-5">
          <div ref={counterRef} className="text-4xl md:text-5xl font-light tracking-tight" style={{ fontVariantNumeric: "tabular-nums" }}>
            0
          </div>
          <div className="text-sm md:text-base opacity-40 ml-1">%</div>
        </div>

        {/* Garis Progress Tipis Elegan */}
        <div className="w-[150px] md:w-[200px] h-[1px] bg-white/10 overflow-hidden">
          <div ref={progressBarRef} className="h-full bg-white/80 w-0" />
        </div>
      </motion.div>

    </div>
  );
}
