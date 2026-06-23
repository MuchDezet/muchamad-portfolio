"use client";

import { useEffect, useRef, useState } from "react"; // Tambahkan useState
import gsap from "gsap"; // Import GSAP
import { motion, AnimatePresence } from "framer-motion"; // Import Framer Motion
import Grainient from "./Grainient";
import WordmarkParticle from "./WordmarkParticle";

// Tambahkan definisi props
interface HeroProps {
  isLoading?: boolean;
}

export default function Hero({ isLoading = false }: HeroProps) { // Terima prop isLoading
  // ── REF UNTUK ELEMEN YANG AKAN DIANIMASIKAN ──
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const globeRef = useRef<HTMLDivElement>(null);

  // State untuk mengontrol cross-fade antara gambar statis yang terbang dengan WebGL
  const [isTransitioning, setIsTransitioning] = useState(true);

  useEffect(() => {
    // Hanya jalankan animasi intro jika isLoading sudah FALSE
    if (!isLoading) {
      // ── KONFIGURASI GSAP UNTUK INTRO ──
      const tl = gsap.timeline({
        defaults: { ease: "expo.out" }, // Ease premium dan 'mahal'
      });

      // ── ANIMASI MASUK ELEMEN HERO ──
      tl.fromTo(
        globeRef.current,
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.5, delay: 0.1 } // Beri sedikit jeda setelah loader hilang
      )
        .fromTo(
          headlineRef.current,
          { y: 60, opacity: 0 },
          { y: 0, opacity: 1, duration: 1.8 },
          "-=1.1" // Tumpang tindih dengan bola dunia
        )
        .fromTo(
          subRef.current,
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 1.6 },
          "-=1.4" // Tumpang tindih dengan judul
        );

      // Setelah animasi layout selesai (~1.2s), hilangkan gambar penutup (framer motion statis)
      // agar WebGL interaktif di bawahnya bisa diklik / dimainkan
      setTimeout(() => {
        setIsTransitioning(false);
      }, 1200);
    }
  }, [isLoading]); // Jalankan ulang saat isLoading berubah

  return (
    <main className="hero-wrapper">
      <div className="grainient-bg" aria-hidden="true">
        <Grainient
          color2="#0e100f"
          color1="#880808"
          color3="#F3CFC6"
          colorBalance={0.32}
          timeSpeed={0.2}
          grainAmount={0}
        />
      </div>

      {/* Grain texture overlay */}
      <div className="grain" aria-hidden="true" />

      {/* Atmospheric background glows */}
      <div className="glow glow-top" aria-hidden="true" />
      <div className="glow glow-mid" aria-hidden="true" />

      {/* ── HERO BODY ── */}
      <section className="hero-content">
        {/* Wireframe globe */}
        <div ref={globeRef} className="globe-wrap" aria-hidden="true"> {/* Tambahkan ref */}
          <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="22" cy="22" rx="21" ry="21" stroke="#f0ede8" strokeWidth="0.8" />
            <ellipse cx="22" cy="22" rx="11" ry="21" stroke="#f0ede8" strokeWidth="0.8" />
            <ellipse cx="22" cy="22" rx="4.5" ry="21" stroke="#f0ede8" strokeWidth="0.8" />
            <ellipse cx="22" cy="22" rx="21" ry="7" stroke="#f0ede8" strokeWidth="0.8" />
            <ellipse cx="22" cy="13" rx="16.5" ry="4.5" stroke="#f0ede8" strokeWidth="0.8" />
            <ellipse cx="22" cy="31" rx="16.5" ry="4.5" stroke="#f0ede8" strokeWidth="0.8" />
          </svg>
        </div>

        <h1 ref={headlineRef} className="hero-headline"> {/* Tambahkan ref */}
          Building digital experiences that think<br />
          move, and evolve beyond<br />
          ordinary expectations.
        </h1>

        <p ref={subRef} className="hero-sub"> {/* Tambahkan ref */}
          Building immersive digital products<br />
          where creativity, engineering,<br />
          and artificial intelligence unite.
        </p>
      </section>

      {/* ── OVERSIZED WORDMARK ── */}
      <div className="wordmark-wrap" aria-hidden="true">
        {/* WebGL Particle yang selalu ter-render, namun awalnya tertutup / tak terlihat */}
        <div style={{ opacity: (!isLoading && !isTransitioning) ? 1 : 0, transition: "opacity 1s ease" }}>
          <WordmarkParticle src="/img/photo/hero.png" />
        </div>

        {/* Gambar transisi dari Loader yang 'terbang' (Shared Element) */}
        <AnimatePresence>
          {!isLoading && isTransitioning && (
            <motion.div
              layoutId="hero-wordmark"
              className="absolute bottom-0 left-0 w-full pointer-events-none"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                layout: { duration: 1.2, ease: [0.76, 0, 0.24, 1] as const },
                opacity: { duration: 0.8, ease: "easeInOut" }
              }}
            >
              <img src="/img/photo/hero.png" alt="Craz" className="w-full h-auto object-cover" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom fade */}
      <div aria-hidden="true" style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        width: "100%",
        height: "220px",
        background: "linear-gradient(to bottom, transparent 0%, #0e100f 100%)",
        zIndex: 10,
        pointerEvents: "none",
      }} />

      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .hero-wrapper {
          position: relative;
          width: 100%;
          height: 100svh;
          min-height: 640px;
          background: #0e100f;
          overflow: hidden;
          overflow-y: hidden;
          display: flex;
          flex-direction: column;
          font-family: var(--font-family-sans);
          color: #f0ede8;
        }

        .grainient-bg {
          position: absolute;
          inset: 0;
          z-index: 0;
          pointer-events: none;
        }

        .grain {
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
          opacity: 0.32;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23g)' opacity='1'/%3E%3C/svg%3E");
          background-size: 220px 220px;
          mix-blend-mode: screen;
        }

        .glow {
          position: absolute;
          pointer-events: none;
          z-index: 0;
          filter: blur(80px);
        }
        .glow-top {
          top: -100px;
          left: 50%;
          transform: translateX(-50%);
          width: 1100px;
          height: 340px;
          background: radial-gradient(ellipse 70% 60% at 50% 0%,
            #3a3a3a 0%, #1e1e1e 30%, #111111 55%, transparent 80%);
          opacity: 0.80;
        }
        .glow-mid {
          top: 10%;
          left: 50%;
          transform: translateX(-50%);
          width: 700px;
          height: 380px;
          background: radial-gradient(ellipse 55% 50% at 50% 40%,
            #222222 0%, transparent 65%);
          opacity: 0.30;
        }

        .hero-content {
          position: relative;
          z-index: 5;
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 0 24px 0;
          margin-top: -400px;
          text-align: center;
        }

        .globe-wrap {
          margin-bottom: 26px;
          opacity: 0.85;
          will-change: transform, opacity; /* Optimasi performa */
        }

        .hero-headline {
          font-size: clamp(14px, 1.85vw, 19px);
          font-weight: 500;
          line-height: 1.65;
          letter-spacing: 0.005em;
          color: #f0ede8;
          max-width: 500px;
          margin-bottom: 24px;
          will-change: transform, opacity; /* Optimasi performa */
        }

        .hero-sub {
          font-size: clamp(13px, 1.55vw, 17px);
          font-weight: 400;
          line-height: 1.7;
          color: rgba(240, 237, 232, 0.8);
          max-width: 400px;
          will-change: transform, opacity; /* Optimasi performa */
        }

        .wordmark-wrap {
          position: absolute;
          z-index: 3;
          bottom: 0;
          left: 0;
          width: 100%;
          pointer-events: none;
          user-select: none;
        }
        .wordmark-img {
          width: 100%;
          height: auto;
          display: block;
          object-fit: cover;
        }

        @media (max-width: 768px) {
          .hero-content { padding-bottom: 40px; }
          .glow-top { width: 600px; height: 220px; }
        }
        @media (prefers-reduced-motion: reduce) {
          * { transition: none !important; animation: none !important; }
        }
      `}</style>
    </main>
  );
}