"use client";

import React, { useState, MouseEvent, useRef, useEffect } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useVelocity,
  useTransform,
  AnimatePresence,
  useScroll,
} from "framer-motion";
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Data dummy sertifikasi (Gunakan gambar landscape 16:9)
const certifications = [
  {
    title: "BEST PRESENTATION & BEST INNOVATION",
    issuer: "JunctionX",
    year: "2024",
    image: "/img/cert/junction.png",
  },
  {
    title: "AI IMPLEMENTATION & DEVELOPMENT",
    issuer: "Dicoding",
    year: "2024",
    image: "/img/cert/dicoding.png",
  },
  {
    title: "Hackathon Decentralized Application",
    issuer: "COINBASE",
    year: "2024",
    image: "/img/cert/coin.png",
  },
  {
    title: "OPTIMIZED AI FOR CODE & BUSINESS",
    issuer: "HACTIVE8",
    year: "2024",
    image: "/img/cert/hactive8.png",
  },

    {
    title: "UI/UX DESIGN BOOTCAMP",
    issuer: "PixelNova Academy",
    year: "2023",
    image: "/img/cert/pixelnova.png",
  },
];

function WordSplit({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {text.split(' ').map((word, i, arr) => (
        <span key={i} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', paddingBottom: '0.1em' }}>
          <span className="w-inner" style={{ display: 'inline-block', transformOrigin: 'top left' }}>
            {word}{i < arr.length - 1 ? '\u00A0' : ''}
          </span>
        </span>
      ))}
    </span>
  );
}

export default function Aboutv2() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Scroll Parallax (Disesuaikan agar pergerakannya lebih subtle dan rapat)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const yList = useTransform(scrollYProgress, [0, 1], [0, -30]);

  // Framer Motion WebGL-like Image Follower Hooks
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothOptions = { damping: 25, stiffness: 150, mass: 0.5 };
  const smoothX = useSpring(mouseX, smoothOptions);
  const smoothY = useSpring(mouseY, smoothOptions);

  const velocityX = useVelocity(smoothX);
  const velocityY = useVelocity(smoothY);

  const skewX = useTransform(velocityX, [-1000, 1000], [15, -15]);
  const skewY = useTransform(velocityY, [-1000, 1000], [-10, 10]);
  const scaleOnMove = useTransform(velocityX, [-1000, 1000], [1, 0.95], { clamp: false });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const { clientX, clientY } = e;
    const { left, top } = containerRef.current.getBoundingClientRect();
    
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  };

  // Ukuran Image 16:9
  const imgWidth = 512; // Sedikit disesuaikan agar proporsional dengan layout yang lebih rapat
  const imgHeight = 288; // 512 / (16/9)

  // Refs for GSAP entrance animations
  const headerLineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const leftColRef = useRef<HTMLDivElement>(null);
  const certItemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dividerRef = useRef<HTMLDivElement>(null);

  // ── GSAP ENTRANCE ANIMATIONS (Same as Creation.tsx) ────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);
    const tweens: gsap.core.Tween[] = [];

    // Header lines - word reveal
    const headerLines = headerLineRefs.current.filter(Boolean) as HTMLDivElement[];
    headerLines.forEach((line, i) => {
      const words = line.querySelectorAll<HTMLElement>('.w-inner');
      if (words.length) {
        gsap.set(words, { y: '160%', opacity: 0, rotationX: -80, scale: 0.8, filter: 'blur(8px)' });
        tweens.push(gsap.to(words, {
          y: '0%', opacity: 1, rotationX: 0, scale: 1, filter: 'blur(0px)',
          duration: 1.6, stagger: 0.04, ease: 'expo.out',
          scrollTrigger: { trigger: line, start: 'top 85%', toggleActions: 'play none none reverse' },
          delay: i * 0.1,
        }) as gsap.core.Tween);
      }
    });

    // Left column
    if (leftColRef.current) {
      gsap.set(leftColRef.current, { opacity: 0, y: 60, filter: 'blur(6px)' });
      tweens.push(gsap.to(leftColRef.current, {
        opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.2, ease: 'expo.out',
        scrollTrigger: { trigger: leftColRef.current, start: 'top 85%', toggleActions: 'play none none reverse' },
      }) as gsap.core.Tween);
    }

    // Divider
    if (dividerRef.current) {
      gsap.set(dividerRef.current, { scaleX: 0, transformOrigin: 'left center' });
      tweens.push(gsap.to(dividerRef.current, {
        scaleX: 1, duration: 1.5, ease: 'expo.inOut',
        scrollTrigger: { trigger: dividerRef.current, start: 'top 90%', toggleActions: 'play none none reverse' },
      }) as gsap.core.Tween);
    }

    // Certification items - staggered entrance
    const certItems = certItemRefs.current.filter(Boolean) as HTMLDivElement[];
    certItems.forEach((item) => {
      gsap.set(item, { opacity: 0, y: 40, filter: 'blur(5px)' });
      tweens.push(gsap.to(item, {
        opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, ease: 'expo.out',
        scrollTrigger: { trigger: item, start: 'top 88%', toggleActions: 'play none none reverse' },
      }) as gsap.core.Tween);
    });

    return () => {
      tweens.forEach((t) => t.kill());
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative w-full bg-[#0a0a0a] text-[#e0e0e0] font-sans selection:bg-white selection:text-black overflow-hidden"
    >
      {/* PANDUAN JARAK DI SINI:
        - Mengurangi pt (padding top) dan pb (padding bottom) dari 48/40 menjadi 24/20 agar tidak terlalu renggang dengan section sebelum/sesudahnya.
      */}
      <div className="w-full px-6 md:px-12 lg:px-20 pt-20 pb-16 md:pt-24 md:pb-20">
        
        {/* Top Header Section (Jarak mb dikurangi dari 40 menjadi 16) */}
        <div className="flex justify-start mb-12 md:mb-16">
          <div className="w-full md:w-[90%] lg:w-[85%] text-3xl sm:text-4xl md:text-5xl lg:text-[4.5rem] leading-[1.1] tracking-[-0.03em] font-light text-white">
            <div
              ref={(el) => { headerLineRefs.current[0] = el; }}
              className="overflow-hidden pb-1"
              style={{ perspective: '1000px' }}
            >
              <WordSplit text="Recognitions &" />
            </div>
            <div
              ref={(el) => { headerLineRefs.current[1] = el; }}
              className="overflow-hidden pb-1"
              style={{ perspective: '1000px' }}
            >
              <WordSplit text="Certifications" className="text-[#606060]" />
            </div>
          </div>
        </div>

        {/* Content Grid (12 Columns seperti About.tsx) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start">
          
          {/* Left Text Column - Context */}
          <div
            ref={leftColRef}
            className="md:col-span-3 flex flex-col gap-4 sticky top-24"
          >
            <h3 className="text-white font-semibold text-lg md:text-xl tracking-wide">
              Proven Excellence
            </h3>
            <p className="text-[10px] md:text-xs text-[#606060] leading-relaxed uppercase tracking-wider">
              A curated list of global recognitions and certifications that validate the intersection of engineering rigour and visual perfection.
            </p>
            <div ref={dividerRef} className="w-full h-[1px] bg-[#1a1a1a] mt-2"></div>
          </div>

          {/* Right Column - Typography List */}
          <motion.div 
            style={{ y: yList }}
            className="md:col-span-9 flex flex-col relative z-10 w-full mt-6 md:mt-0"
            onMouseLeave={() => setActiveIndex(null)}
          >
            {certifications.map((cert, index) => (
              <div
                ref={(el) => { certItemRefs.current[index] = el; }}
                key={index}
                onMouseEnter={() => setActiveIndex(index)}
                className="group relative flex flex-col xl:flex-row justify-between items-start xl:items-end py-8 md:py-10 border-b border-[#1a1a1a] cursor-default transition-colors duration-500 hover:border-[#404040]"
              >
                {/* TITLE */}
                <h2 className="relative z-10 text-4xl md:text-5xl lg:text-[4.5rem] font-light uppercase tracking-[-0.03em] leading-[0.95] m-0 text-white transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-4 group-hover:text-transparent group-hover:[-webkit-text-stroke:1px_#e0e0e0]">
                  {cert.title}
                </h2>

                {/* METADATA */}
                <div className="relative z-10 flex items-center gap-4 mt-4 xl:mt-0 text-[10px] md:text-xs uppercase tracking-widest text-[#606060] transition-all duration-500 ease-out group-hover:text-[#a0a0a0] group-hover:-translate-x-4">
                  <span>{cert.issuer}</span>
                  <span className="w-6 h-[1px] bg-[#2a2a2a] group-hover:bg-[#a0a0a0] transition-colors"></span>
                  <span className="text-[#a0a0a0] group-hover:text-white">{cert.year}</span>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* FLOATING IMAGE REVEAL */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <motion.div
          className="absolute top-0 left-0 overflow-hidden rounded-sm border border-[#1a1a1a] bg-[#050505]"
          style={{
            width: imgWidth,
            height: imgHeight,
            x: useTransform(smoothX, (value) => value - imgWidth / 2), 
            y: useTransform(smoothY, (value) => value - imgHeight / 2),
            skewX,
            skewY,
            scale: scaleOnMove,
            opacity: activeIndex !== null ? 1 : 0,
          }}
          transition={{
            opacity: { duration: 0.3, ease: 'linear' },
            default: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } 
          }}
        >
          <AnimatePresence mode="wait">
            {activeIndex !== null && (
              <motion.img
                key={activeIndex}
                src={certifications[activeIndex].image}
                alt={certifications[activeIndex].title}
                initial={{ opacity: 0, scale: 1.1, filter: 'grayscale(100%)' }}
                animate={{ opacity: 1, scale: 1, filter: 'grayscale(0%)' }}
                exit={{ opacity: 0, scale: 1.05, filter: 'grayscale(100%)' }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as const }}
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}