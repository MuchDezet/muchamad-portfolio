"use client";

import { useRef, useEffect, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { refreshScopedScrollTriggers } from "@/lib/scroll-trigger";

gsap.registerPlugin(ScrollTrigger);

// ─── Props ────────────────────────────────────────────────────────────────────
interface CtaProps {
  /** Path/URL ke foto tim di dalam headline */
  teamImageSrc?: string;
  teamImageAlt?: string;
}

// ─── 7 video cards ────────────────────────────────────────────────────────────
const VIDEOS = [
  { id: 1, src: "/videos/1.mp4", label: "Project 01" },
  { id: 2, src: "/videos/2.mp4", label: "Project 02" },
  { id: 3, src: "/videos/3.mp4", label: "Project 03" },
  { id: 4, src: "/videos/4.mp4", label: "Project 04" },
  { id: 5, src: "/videos/5.mp4", label: "Project 05" },
  { id: 6, src: "/videos/6.mp4", label: "Project 06" },
  { id: 7, src: "/videos/7.mp4", label: "Project 07" },
];

// ─── Single video card (autoplay, no sound, hover-pause UX) ──────────────────
function VideoCard({ src }: { src: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.play().catch(() => { });
  }, []);

  return (
    <div className="vc-wrap">
      <video
        ref={ref}
        src={src}
        loop
        muted
        playsInline
        preload="auto"
        className="vc-video"
      />
      <div className="vc-vignette" />
    </div>
  );
}

// ─── WordSplit helper (same as Creation.tsx) ─────────────────────────────────
function WordSplit({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {text.split(' ').map((word, i, arr) => (
        <span key={i} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', paddingBottom: '0.1em' }}>
          <span className="cta-w-inner" style={{ display: 'inline-block', transformOrigin: 'top left' }}>
            {word}{i < arr.length - 1 ? '\u00A0' : ''}
          </span>
        </span>
      ))}
    </span>
  );
}

// ─── Main CTA section ─────────────────────────────────────────────────────────
export default function Cta({
  teamImageSrc = "/img/photo/anjas.png",
  teamImageAlt = "Our team",
}: CtaProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const hl1Ref = useRef<HTMLDivElement>(null);
  const hl2Ref = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const pathname = usePathname();

  const onMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.pageX - (trackRef.current?.offsetLeft ?? 0));
    setScrollLeft(trackRef.current?.scrollLeft ?? 0);
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !trackRef.current) return;
    e.preventDefault();
    const x = e.pageX - (trackRef.current.offsetLeft ?? 0);
    trackRef.current.scrollLeft = scrollLeft - (x - startX) * 1.4;
  };
  const onMouseUp = () => setIsDragging(false);

  // ── GSAP ENTRANCE ANIMATIONS (setup once — jangan reset saat navigasi) ──
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const ctx = gsap.context(() => {
      // Headline line 1: "LET'S WORK" — word reveal
      if (hl1Ref.current) {
        const words = hl1Ref.current.querySelectorAll<HTMLElement>('.cta-w-inner');
        gsap.set(words, { y: '160%', opacity: 0, rotationX: -80, rotationZ: 3, scale: 0.8, filter: 'blur(12px)' });
        gsap.to(words, {
          y: '0%', opacity: 1, rotationX: 0, rotationZ: 0, scale: 1, filter: 'blur(0px)',
          duration: 1.6, stagger: 0.04, ease: 'expo.out',
          scrollTrigger: { trigger: hl1Ref.current, start: 'top 85%', toggleActions: 'play none none reverse' },
        });
      }

      // Headline line 2: "[pill] TOGETHER" — word reveal
      if (hl2Ref.current) {
        const words2 = hl2Ref.current.querySelectorAll<HTMLElement>('.cta-w-inner');
        gsap.set(words2, { y: '130%', opacity: 0, rotationX: -50, filter: 'blur(8px)' });
        gsap.to(words2, {
          y: '0%', opacity: 1, rotationX: 0, filter: 'blur(0px)',
          duration: 1.4, stagger: 0.03, ease: 'power4.out',
          scrollTrigger: { trigger: hl2Ref.current, start: 'top 88%', toggleActions: 'play none none reverse' },
        });
        // Pill image
        const pill = hl2Ref.current.querySelector<HTMLElement>('.cta-pill');
        if (pill) {
          gsap.set(pill, { scale: 0, opacity: 0, rotation: -45 });
          gsap.to(pill, {
            scale: 1, opacity: 1, rotation: 0, duration: 1.6, ease: 'elastic.out(1,0.3)',
            scrollTrigger: { trigger: hl2Ref.current, start: 'top 88%', toggleActions: 'play none none reverse' },
          });
        }
      }

      // Copy block — slide in from right
      if (copyRef.current) {
        gsap.set(copyRef.current, { x: 40, opacity: 0, filter: 'blur(5px)' });
        gsap.to(copyRef.current, {
          x: 0, opacity: 1, filter: 'blur(0px)', duration: 1.4, delay: 0.15, ease: 'expo.out',
          scrollTrigger: { trigger: copyRef.current, start: 'top 90%', toggleActions: 'play none none reverse' },
        });
      }

      // CTA link — slide up
      if (linkRef.current) {
        gsap.set(linkRef.current, { y: 30, opacity: 0, filter: 'blur(6px)' });
        gsap.to(linkRef.current, {
          y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.2, ease: 'power3.out',
          scrollTrigger: { trigger: linkRef.current, start: 'top 90%', toggleActions: 'play none none reverse' },
        });
      }

      // Divider — scaleX wipe
      if (dividerRef.current) {
        gsap.set(dividerRef.current, { scaleX: 0, transformOrigin: 'center center', filter: 'blur(4px)' });
        const tl = gsap.timeline({ scrollTrigger: { trigger: dividerRef.current, start: 'top 92%', toggleActions: 'play none none reverse' } });
        tl.to(dividerRef.current, { scaleX: 1, filter: 'blur(0px)', duration: 2, ease: 'expo.inOut' })
          .to(dividerRef.current, { boxShadow: '0 0 30px 4px rgba(0,0,0,0.08)', duration: 0.6, ease: 'power2.out', yoyo: true, repeat: 1 }, '-=1');
      }

      // Video cards — staggered reveal from bottom
      if (stripRef.current) {
        const cards = stripRef.current.querySelectorAll<HTMLElement>('.cta-card');
        gsap.set(cards, { y: 100, opacity: 0, scale: 0.9, filter: 'blur(10px)' });
        gsap.to(cards, {
          y: 0, opacity: 1, scale: 1, filter: 'blur(0px)',
          duration: 1.4, stagger: { amount: 0.5, from: 'start' }, ease: 'expo.out',
          scrollTrigger: { trigger: stripRef.current, start: 'top 85%', toggleActions: 'play none none reverse' },
        });
      }
    }, sectionRef.current ?? undefined);

    const timers = [
      refreshScopedScrollTriggers(sectionRef.current, { delay: 100 }),
      refreshScopedScrollTriggers(sectionRef.current, { delay: 600 }),
    ];

    return () => {
      timers.forEach((id) => id !== undefined && clearTimeout(id));
      ctx.revert();
    };
  }, []);

  // ── Refresh posisi ScrollTrigger saat halaman berubah (tanpa reset opacity) ──
  useEffect(() => {
    const root = sectionRef.current;
    const timers = [
      refreshScopedScrollTriggers(root, { delay: 100 }),
      refreshScopedScrollTriggers(root, { delay: 600 }),
      refreshScopedScrollTriggers(root, { delay: 1200 }),
    ];

    return () => {
      timers.forEach((id) => id !== undefined && clearTimeout(id));
    };
  }, [pathname]);

  return (
    <>
      <style>{`
        /* ── ROOT ──────────────────────────────────── */
        .cta-root {
          background: #ffffff;
          font-family: var(--font-family-sans);
          overflow: hidden;
          padding-top: 140px;
        }

        /* ── HERO ──────────────────────────────────── */
        .cta-hero {
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          padding: 72px 72px 60px;
          gap: 32px;
        }

        /* ── HEADLINE ──────────────────────────────── */
        .cta-headline-block { display: flex; flex-direction: column; }

        .cta-hl {
          font-size: clamp(52px, 7.4vw, 100px);
          font-weight: 900;
          line-height: 0.90;
          letter-spacing: -0.035em;
          color: #0d0d0d;
          text-transform: uppercase;
          display: flex;
          align-items: center;
          gap: 18px;
          white-space: nowrap;
        }

        .cta-pill {
          width: clamp(76px, 8.5vw, 116px);
          height: clamp(58px, 6.5vw, 88px);
          border-radius: 10px;
          overflow: hidden;
          flex-shrink: 0;
          background: #e0ddd7;
          position: relative;
          top: 3px;
          display: block;
        }
        .cta-pill-svg { width: 100%; height: 100%; display: block; }

        /* ── RIGHT COPY ────────────────────────────── */
        .cta-copy { padding-left: 16px; }

        .cta-tagline {
          font-size: clamp(14px, 1.35vw, 17px);
          font-weight: 400;
          color: #333;
          line-height: 1.6;
          margin: 0 0 30px;
          max-width: 320px;
        }

        /* ── CTA LINK (AWWWARDS EXCLUSIVE HOVER) ───── */
        .cta-link {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 16px 32px; 
          margin-left: -32px; 
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #0d0d0d;
          text-decoration: none;
          z-index: 1;
          
          /* Ruangan Kedalaman 3D untuk Simulasi Efek WebGL */
          perspective: 1200px;
        }

        /* 🔥 LAYER TEKS UTAMA (BISA MENGHILANG SECARA ELEGAN) 🔥 */
        .cta-link-text {
          position: relative;
          z-index: 10;
          display: inline-flex;
          align-items: center;
          gap: 9px;
          opacity: 1;
          
          /* Animasi transisi gabungan untuk seluruh transformasi */
          transition: all 0.6s cubic-bezier(0.19, 1, 0.22, 1);
        }

        /* KEADAAN SAAT HOVER: Tulisan SAY HELLO memudar hancur ke atas */
        .cta-link:hover .cta-link-text {
          opacity: 0;
          transform: translateY(-16px) scale(0.85);
          filter: blur(6px); /* Efek larut buram yang sinematik */
        }

        /* 🔥 HIGH-END SIMULASI WEBGL LIQUID DISPLACEMENT (GAMBAR JAUH LEBIH BESAR) 🔥 */
        .cta-link-img {
          position: absolute;
          top: 50%;
          left: 50%;
          
          /* UKURAN DIMENSI DIALOKASIKAN JAUH LEBIH BESAR AGAR COCOK DENGAN SPLASH DRIP */
          width: clamp(290px, 25vw, 390px);
          height: clamp(120px, 10vw, 160px);
          
          /* State Awal: Tersembunyi jauh di ruang belakang, miring terdistorsi, & buram baur */
          transform: translate(-50%, -50%) translateZ(-250px) rotateX(-65deg) rotateY(20deg) skewX(-15deg) scale(0.4);
          opacity: 0;
          filter: blur(20px) brightness(1.6);
          
          z-index: 1;
          pointer-events: none;
          transform-origin: center center;
          
          /* Spring Physics Transition (Kurva lentur menyerupai gerakan elastis cairan) */
          transition: 
            opacity 0.4s cubic-bezier(0.215, 0.610, 0.355, 1),
            filter 0.5s ease,
            transform 0.85s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            
          overflow: visible;
        }

        /* State saat di-hover: Gambar meledak maju menggantikan posisi teks */
        .cta-link:hover .cta-link-img {
          opacity: 1;
          filter: blur(0px) brightness(1);
          transform: translate(-50%, -50%) translateZ(0) rotateX(0deg) rotateY(0deg) skewX(0deg) scale(1.15);
          
          /* Menjalankan loop animasi ombak fluida secara kontinu */
          animation: awwwardsWebGLWobble 4s ease-in-out infinite alternate;
          animation-delay: 0.85s;
        }

        /* EFEK PARALLAX INTERNAL (Simulasi lensa pembiasan kaca WebGL) */
        .cta-link-img img {
          object-fit: contain !important; /* contain agar seluruh tetesan cairan transparan tidak terpotong */
          width: 100% !important;
          height: 100% !important;
          position: relative !important;
          
          /* Skala awal raksasa di dalam container */
          transform: scale(1.8) rotate(-10deg);
          transition: transform 0.9s cubic-bezier(0.19, 1, 0.22, 1);
        }

        .cta-link:hover .cta-link-img img {
          transform: scale(1.05) rotate(0deg);
        }

        /* KEYFRAMES: Gelombang mikro organik konstan agar gambar transparan terus bergerak dinamis */
        @keyframes awwwardsWebGLWobble {
          0% {
            transform: translate(-50%, -50%) translateZ(0) scale(1.15) rotate(0deg) skewY(0deg) skewX(0deg);
          }
          33% {
            transform: translate(-49%, -52%) translateZ(10px) scale(1.18) rotate(1.5deg) skewY(1deg) skewX(-1deg);
          }
          66% {
            transform: translate(-51%, -48%) translateZ(-8px) scale(1.12) rotate(-1.5deg) skewY(-1deg) skewX(1.5deg);
          }
          100% {
            transform: translate(-50%, -50%) translateZ(0) scale(1.15) rotate(0deg) skewY(0deg) skewX(0deg);
          }
        }

        /* ── DIVIDER ───────────────────────────────── */
        .cta-hr {
          height: 1px;
          background: #e8e8e8;
          margin: 0 72px;
        }

        /* ── STRIP ─────────────────────────────────── */
        .cta-strip-wrap {
          width: 100%;
          overflow: hidden;
          padding: 36px 0 60px;
        }

        .cta-strip-track {
          display: flex;
          gap: 14px;
          overflow-x: auto;
          scroll-behavior: smooth;
          cursor: grab;
          user-select: none;
          scrollbar-width: none;
          -ms-overflow-style: none;
          padding: 10px 72px 14px;
        }
        .cta-strip-track::-webkit-scrollbar { display: none; }
        .cta-strip-track.dragging { cursor: grabbing; }

        /* ── CARD SHELL ────────────────────────────── */
        .cta-card {
          flex: 0 0 calc((100vw - 144px - 6 * 14px) / 7);
          min-width: 160px;
          max-width: 230px;
          aspect-ratio: 3 / 2;
          border-radius: 10px;
          overflow: hidden;
          position: relative;
          box-shadow: 0 2px 12px rgba(0,0,0,0.08);
        }

        /* ── VIDEO CARD INNER ──────────────────────── */
        .vc-wrap {
          width: 100%;
          height: 100%;
          position: relative;
          background: #0a0a0a;
          overflow: hidden;
        }

        .vc-video {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          pointer-events: none;
        }

        .vc-vignette {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to top,
            rgba(0,0,0,0.52) 0%,
            rgba(0,0,0,0.10) 40%,
            transparent 100%
          );
          pointer-events: none;
        }

        .vc-label {
          position: absolute;
          bottom: 10px;
          left: 12px;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.88);
          opacity: 0;
          transform: translateY(4px);
          transition: opacity 0.22s ease, transform 0.22s ease;
          pointer-events: none;
        }
        .vc-label.visible {
          opacity: 1;
          transform: translateY(0);
        }

        /* ── RESPONSIVE ────────────────────────────── */
        @media (max-width: 860px) {
          .cta-hero { grid-template-columns:1fr; padding:52px 32px 44px; gap:28px; }
          .cta-copy { padding-left:0; }
          .cta-hr { margin:0 32px; }
          .cta-strip-track { padding-left:32px; padding-right:32px; }
          .cta-link { margin-left: 0; padding: 16px 0; }
        }
        @media (max-width: 480px) {
          .cta-hero { padding:40px 20px 36px; }
          .cta-hr { margin:0 20px; }
          .cta-strip-track { padding-left:20px; padding-right:20px; }
          .cta-hl { font-size:clamp(34px,11vw,52px); gap:12px; }
          .cta-pill { width:58px; height:44px; }
        }
        @media (prefers-reduced-motion:reduce) {
          .cta-card, .cta-link, .vc-label, .cta-link-text { transition:none !important; animation:none !important; }
          .vc-video { display:none; }
        }
      `}</style>

      <section ref={sectionRef} className="cta-root" data-nav-theme="light">

        {/* ── HERO ── */}
        <div className="cta-hero">
          <div className="cta-headline-block">
            <div ref={hl1Ref} className="cta-hl" style={{ perspective: '1000px' }}>
              <WordSplit text="LET'S WORK" />
            </div>
            <div ref={hl2Ref} className="cta-hl" style={{ perspective: '1000px' }}>
              <div className="cta-pill" aria-hidden="true">
                {teamImageSrc ? (
                  <Image
                    src={teamImageSrc}
                    alt={teamImageAlt}
                    fill
                    style={{ objectFit: "cover" }}
                    sizes="(max-width:480px) 58px, (max-width:860px) 76px, 116px"
                  />
                ) : (
                  <svg
                    className="cta-pill-svg"
                    viewBox="0 0 116 88"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <rect width="116" height="88" fill="#d9d6d0" />
                    <circle cx="30" cy="28" r="11" fill="#bbb8b2" />
                    <ellipse cx="30" cy="58" rx="16" ry="12" fill="#bbb8b2" />
                    <circle cx="58" cy="24" r="12" fill="#c8c5be" />
                    <ellipse cx="58" cy="56" rx="17" ry="13" fill="#c8c5be" />
                    <circle cx="86" cy="28" r="11" fill="#bbb8b2" />
                    <ellipse cx="86" cy="58" rx="16" ry="12" fill="#bbb8b2" />
                    <rect x="36" y="64" width="44" height="14" rx="2" fill="#a6a39d" />
                    <rect x="32" y="77" width="52" height="3" rx="1" fill="#9a9792" />
                  </svg>
                )}
              </div>
              <WordSplit text="TOGETHER" />
            </div>
          </div>

          {/* Right copy */}
          <div ref={copyRef} className="cta-copy">
            <p className="cta-tagline">
              Work with us if average isn&apos;t your thing.<br />
              Drop it, we&apos;ll build it!
            </p>

            {/* ── BUTTON SAY HELLO DENGAN POP-UP IMAGE ── */}
            <a ref={linkRef} href="/contact" className="cta-link">
              {/* Layer Gambar Distorsi (Murni menggunakan class .cta-link-img milik Anda) */}
              <div className="cta-link-img">
                <Image
                  src="/img/button/1.png"
                  alt="Say Hello Background"
                  fill
                  priority
                />
              </div>

              {/* Layer Teks Utama */}
              <span className="cta-link-text">
                SAY HELLO <span className="arrow">→</span>
              </span>
            </a>

          </div>
        </div>

        {/* ── DIVIDER ── */}
        <div ref={dividerRef} className="cta-hr" />

        {/* ── VIDEO STRIP ── */}
        <div ref={stripRef} className="cta-strip-wrap">
          <div
            ref={trackRef}
            className={`cta-strip-track${isDragging ? " dragging" : ""}`}
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
            onMouseLeave={onMouseUp}
          >
            {VIDEOS.map((v) => (
              <div key={v.id} className="cta-card">
                <VideoCard src={v.src} label={v.label} />
              </div>
            ))}
          </div>
        </div>

      </section>
    </>
  );
}