"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { useTransitionContext } from "@/app/components/frontweb/TransitionContext";
import { motion, useSpring, useMotionValue } from "framer-motion";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// ─── DATA LENGKAP ─────────────────────────────────────────────────────────────
const featuredProjects = [
  { id: "matera", title: "Matera", tagline: "le syndic du 21e siècle", videoUrl: "https://studionamma.vercel.app/videos/matera/matera-highlight-2.mp4", href: "/work/matera" },
  { id: "chance", title: "Chance", tagline: "rencontrer l'amour pro", videoUrl: "https://studionamma.vercel.app/videos/chance/chance-cover.mp4", href: "/work/chance" },
  { id: "silvr", title: "Silvr", tagline: "supercharge business loan", videoUrl: "https://studionamma.vercel.app/videos/silvr/silvr-highlight.mp4", href: "/work/silvr" },
  { id: "intramuros", title: "Intramuros", tagline: "Intramuros magazine", videoUrl: "https://studionamma.vercel.app/videos/intramuros/intramuros-highlight.mp4", href: "/work/intramuros-magazine" }
];

const recentProjects = [
  { id: "malibou", name: "malibou", description: "Payroll mastered, expert by your side.", videoUrl: "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68c349e844f77d523b18b8d9_MALIBOU-video-cover-work-transcode.mp4", href: "/work/malibou" },
  { id: "zefir", name: "Zefir", description: "The collective real estate sales platform", videoUrl: "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68c34afef65d7aef8cdf1b51_zefir-video-cover-work-transcode.mp4", href: "/work/zefir" },
  { id: "heysimon", name: "HeySimon", description: "The graphic design studio on subscription", videoUrl: "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68c34c1b6d0149efa3e3ee74_hey-simon-cover-work-transcode.mp4", href: "/work/heysimon" },
  { id: "osol", name: "Osol", description: "Power unleashed work redefined", videoUrl: "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68c34c799a0fdd8c0ab752cf_OSOL-COVER-work-transcode.mp4", href: "/work/osol" },
  { id: "supercomics", name: "Supercomics", description: "France's leader in certified CGC comics", videoUrl: "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68c34d6268b8fea92f3507a7_supercomics-cover-work-transcode.mp4", href: "/work/supercomics" },
  { id: "silvr2", name: "Silvr", description: "Supercharged Business Loans", videoUrl: "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68c34dcde68d97df2b61f466_SILVR-Reel-03-video-2-version-ciel-work-transcode.mp4", href: "/work/silvr" },
  { id: "matera2", name: "Matera", description: "The 21st-century property manager", videoUrl: "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68c34e6731bcfb58b939fdae_matera-cover-work-transcode.mp4", href: "/work/matera" },
  { id: "orus-energy", name: "Orus Energy", description: "Make the most of your electricity consumption", videoUrl: "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68c34ef2f8b849c927427c6e_Orus-Energy-cover-work-transcode.mp4", href: "/work/orus-energy" },
  { id: "chance2", name: "Chance", description: "Find your professional match", videoUrl: "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68d14f4d581e91da74de2f9f_chance-cover-transcode.mp4", href: "/work/chance" },
  { id: "intramuros2", name: "Intramuros", description: "Design is everywhere.", videoUrl: "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68c34fa408140526badcb49a_intra-cover-work-transcode.mp4", href: "/work/intramuros-magazine" }
];

const archiveProjects = [
  { id: "bip", label: "BIP, Export & Import Services. 2025.", images: ["/img/portfolio/buana/buana.png", "/img/portfolio/buana/buana3.png", "/img/portfolio/buana/buana4.png"] },
  { id: "ines", label: "Ines, scale-up. 2026.", images: ["/img/portfolio/ines/ines.png", "/img/portfolio/ines/ines2.png", "/img/portfolio/ines/ines3.png"] },
  { id: "getall", label: "Getall, AI Agents. 2026.", images: ["/img/portfolio/getall/getall.png", "videos/getall.mp4", "videos/8.mp4"] },
  { id: "sunset", label: "Sunset, Events Website 2025", images: ["/img/portfolio/sunset/sunset.png", "/videos/sunset.mp4", "/img/portfolio/sunset/sunset1.png"] },
  { id: "manna", label: "Manna, Desain Architetture 2025", images: ["/img/portfolio/manna/manna.png", "/img/portfolio/manna/manna2.png", "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985/68c298cca8b262f7cad62212_imgi_9_64d0fb72e450b80e0826587e_HSM-08.webp"] },
  { id: "co2ai", label: "CO2 AI, scale-up. 2023.", images: ["https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985/688fa034c3a40ec8b9234226_673f3c9cb58f05d2e9b865ec_Figma%20File.webp", "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985/688fa807e11564cdcf123168_video-output-AA0A84C6-ACBE-438A-B98C-147E68646077-1-ezgif.com-optimize.gif", "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985/688fa83ed965015d4e713025_673f3c9cb58f05d2e9b865f0_Group%20123.webp"] },
  { id: "elevate", label: "elevate, sport. 2025.", images: ["https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985/68ece02e87a6c159abded56c_dsd.webp", "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985/68ece01e346fe64d836f8398_dsFrame%20427319746.webp", "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985/68ece00c7d472c75bfc1d27c_imgi_52_67900dd1c7d2d761284686c3_PREMIERS%20PAS%20A%CC%80%20LA%20SALLE.webp"] },
  { id: "antartic", label: "antartic, agency creative. 2023.", images: ["https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985/688276a7edcdf6a45f024565_antartik%20mini.webp", "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985/68c29abbd175327ff1e11f6c_Bookshelf%20with%20Nature-Themed%20Items.webp", "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985/68c29ac9167b3147057611d8_Retro%20Magazine%20Spread.webp"] },
  { id: "gotosell", label: "Go To Sell, services. 2024.", images: ["https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985/68c29bc90c3ffd10bc0597a7_eeStreet%20Wall%20Billboard%205%201.webp", "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985/68c29be3f7be71802d0a81f8_imgi_4_66996fedff2570b6b9972518_gotosell-home-hero.webp", "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985/68c29bd6c2bf97e4e353dd81_sdsfsdf1%20MAIN%20FILE%202.webp"] },
  { id: "yield", label: "Yield Studio, Agency. 2022.", images: ["https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985/68c29d72182d50268911dc04_Modern%20Office%20Collaboration.webp", "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985/68c29ccf92d99cb15eed9a83_YieldCover%201%20(1).webp", "https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985/68c29cdccc8c7a2346bd5436_yield%20mini%201%20(1).webp"] }
];

// ─── 1. FEATURED: VERTICAL STACKING PIN (GSAP) ────────────────────────────────
function FeaturedVerticalStack() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray(".stack-panel");

      panels.forEach((panel: any) => {
        ScrollTrigger.create({
          trigger: panel,
          start: "top top",
          pin: true,
          pinSpacing: false, // Membiarkan panel di bawahnya menimpa (efek stack)
          animation: gsap.to(panel.querySelector('.stack-content'), {
            scale: 0.9,
            opacity: 0,
            y: -50,
            ease: "power2.inOut"
          }),
          scrub: true,
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="featured-stack-wrapper">
      {featuredProjects.map((p, i) => (
        <div key={p.id} className="stack-panel" style={{ zIndex: i }}>
          <video src={p.videoUrl} autoPlay muted loop playsInline className="stack-video" />
          {/* Overlay gelap agar teks putih tetap terbaca sempurna di atas video */}
          <div className="stack-overlay"></div>
          <div className="stack-content">
            <h2 className="stack-title">{p.title}</h2>
            <p className="stack-tagline">{p.tagline}</p>
          </div>
        </div>
      ))}
    </section>
  );
}

// ─── 2. RECENT: WHITE THEME IMMERSIVE LIST ────────────────────────────────────
function RecentImmersiveList() {
  const { navigate } = useTransitionContext();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Custom cursor physics
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { damping: 25, stiffness: 150, mass: 0.5 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const handleMouseMove = (e: React.MouseEvent) => {
    mouseX.set(e.clientX);
    mouseY.set(e.clientY);
  };

  const activeProject = recentProjects.find(p => p.id === hoveredId);

  return (
    <section className="recent-pure-section" onMouseMove={handleMouseMove}>
      <div className="recent-header">
        <span>[ {recentProjects.length} ]</span>
        <span>Recent Intelligence</span>
      </div>

      <div className="recent-list-pure">
        {recentProjects.map((p) => {
          const isActive = hoveredId === p.id;
          const isDimmed = hoveredId !== null && !isActive;

          return (
            <div
              key={p.id}
              onClick={() => navigate(p.href)}
              className={`recent-row-pure ${isActive ? 'active' : ''} ${isDimmed ? 'dimmed' : ''}`}
              onMouseEnter={() => setHoveredId(p.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <h3 className="recent-huge-text">{p.name}</h3>
              <span className="recent-desc">{p.description}</span>
            </div>
          );
        })}
      </div>

      {/* Floating Video - diberi shadow elegan karena background putih */}
      <motion.div
        className="floating-video-container"
        style={{ x: smoothX, y: smoothY, opacity: hoveredId ? 1 : 0, scale: hoveredId ? 1 : 0.8 }}
      >
        <div className="floating-video-mask">
          {activeProject && (
            <video key={activeProject.videoUrl} src={activeProject.videoUrl} autoPlay muted loop playsInline />
          )}
        </div>
      </motion.div>
    </section>
  );
}

// ─── 3. ARCHIVES: WHITE THEME INTERACTIVE ─────────────────────────────────────
function ArchivesInteractive() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <section className="archives-pure-section">
      <div className="archive-header">
        <span>Archives</span>
        <span>The Vault</span>
      </div>

      <div className="archive-pure-list">
        {archiveProjects.map((p) => (
          <div
            key={p.id}
            className={`archive-pure-row ${hoveredId === p.id ? 'active' : ''} ${hoveredId && hoveredId !== p.id ? 'dimmed' : ''}`}
            onMouseEnter={() => setHoveredId(p.id)}
            onMouseLeave={() => setHoveredId(null)}
          >
            <div className="archive-label-pure">{p.label}</div>

            {/* Reveal gambar melayang di latar belakang baris */}
            <div className={`archive-mozaic-inline ${hoveredId === p.id ? 'show' : ''}`}>
              {p.images.map((src, idx) => {
                const isVideo = src.endsWith(".mp4") || src.endsWith(".webm");
                return (
                  <div key={idx} className={`archive-img-pure img-pos-${idx}`}>
                    {isVideo ? (
                      <video src={src} autoPlay loop muted playsInline />
                    ) : (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={src} alt="Archive visual" loading="lazy" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── 4. PAGE COMPONENT ────────────────────────────────────────────────────────
export default function WorkPure() {
  return (
    <>
      <style>{styles}</style>

      <main className="work-master-container">
        {/* HERO - Masking Reveal Animation */}
        <section className="hero-pure">
          <div className="hero-mask-container">
            <motion.h1
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] as const, delay: 0.1 }}
              className="hero-title"
            >
              My
            </motion.h1>
          </div>
          <div className="hero-gap"></div>
          <div className="hero-mask-container serif-mask">
            <motion.h1
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] as const, delay: 0.2 }}
              className="hero-title italic-serif"
            >
              Works.
            </motion.h1>
          </div>
        </section>

        <FeaturedVerticalStack />
        <RecentImmersiveList />
        <ArchivesInteractive />
      </main>
    </>
  );
}

// ─── 5. PURE LIGHT THEME CSS ──────────────────────────────────────────────────
const styles = `
  :root {
    --bg-pure: #ffffff;      /* Putih bersih */
    --fg-pure: #111111;      /* Hitam pekat untuk teks */
    --fg-dim: rgba(17, 17, 17, 0.15); /* Abu-abu redup untuk elemen yang tidak aktif */
    --font-serif: var(--font-family-display);
    --font-sans: var(--font-family-sans);
  }

  body, html {
    margin: 0;
    padding: 0;
    background-color: var(--bg-pure);
    color: var(--fg-pure);
    overscroll-behavior: none;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  .work-master-container {
    position: relative;
    width: 100%;
    background-color: var(--bg-pure);
  }

  /* ── HERO ── */
  .hero-pure {
    height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 0 5vw;
  }

  .hero-mask-container {
    overflow: hidden; /* Penting untuk efek reveal animasi dari bawah */
    line-height: 0.85;
  }

  .hero-mask-container.serif-mask {
    overflow: visible; /* Izinkan descender italic 'g' tampil penuh */
    line-height: 0.55;
  }

  .hero-gap {
    height: 0;
  }

  .hero-title {
    font-family: var(--font-sans);
    font-size: clamp(80px, 15vw, 250px);
    font-weight: 800;
    letter-spacing: -0.04em;
    text-transform: uppercase;
    color: var(--fg-pure);
    margin: 0;
  }

  .italic-serif {
    font-family: var(--font-serif);
    font-style: italic;
    font-weight: 300;
    text-transform: lowercase;
  }

  /* ── FEATURED STACK (VERTICAL PINNING) ── */
  .featured-stack-wrapper {
    position: relative;
    width: 100%;
    background-color: var(--bg-pure);
  }

  .stack-panel {
    height: 100vh;
    width: 100%;
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    padding: 5vw;
    overflow: hidden;
  }

  .stack-video {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: -2;
  }

  .stack-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    /* Gradient yang lebih halus agar teks putih terbaca di atas video terang/gelap */
    background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 60%);
    z-index: -1;
  }

  .stack-content {
    will-change: transform, opacity;
    color: #ffffff; /* Selalu putih karena overlay video */
  }

  .stack-title {
    font-family: var(--font-sans);
    font-size: clamp(60px, 10vw, 150px);
    font-weight: 800;
    line-height: 0.9;
    letter-spacing: -0.03em;
    text-transform: uppercase;
    margin: 0;
  }

  .stack-tagline {
    font-family: var(--font-serif);
    font-size: clamp(20px, 3vw, 40px);
    font-style: italic;
    opacity: 0.9;
    margin: 10px 0 0 0;
  }

  /* ── RECENT IMMERSIVE LIST ── */
  .recent-pure-section {
    position: relative;
    padding: 15vh 5vw;
    background: var(--bg-pure);
    z-index: 50;
  }

  .recent-header {
    display: flex;
    justify-content: space-between;
    font-family: var(--font-sans);
    font-size: 14px;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--fg-pure);
    opacity: 0.4;
    margin-bottom: 10vh;
  }

  .recent-list-pure {
    display: flex;
    flex-direction: column;
  }

  .recent-row-pure {
    display: flex;
    justify-content: space-between;
    align-items: center;
    text-decoration: none;
    color: var(--fg-pure);
    padding: 2vh 0;
    cursor: pointer;
    transition: color 0.4s ease;
  }

  .recent-row-pure.dimmed {
    color: var(--fg-dim);
  }

  .recent-huge-text {
    font-family: var(--font-sans);
    font-size: clamp(40px, 7vw, 120px);
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: -0.03em;
    line-height: 1;
    margin: 0;
    transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  }

  /* Geser sedikit teks ke kanan saat dihover untuk efek dinamis */
  .recent-row-pure.active .recent-huge-text {
    transform: translateX(20px);
  }

  .recent-desc {
    font-family: var(--font-serif);
    font-size: clamp(14px, 1.5vw, 24px);
    font-style: italic;
    opacity: 0;
    transform: translateX(-20px);
    transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    text-align: right;
  }

  .recent-row-pure.active .recent-desc {
    opacity: 1;
    transform: translateX(0);
  }

  /* FLOATING VIDEO IN LIGHT MODE */
  .floating-video-container {
    position: fixed;
    top: -15vh;
    left: -10vw;
    width: 25vw;
    min-width: 300px;
    aspect-ratio: 4/3;
    pointer-events: none;
    z-index: 100;
  }

  .floating-video-mask {
    width: 100%;
    height: 100%;
    border-radius: 2px;
    overflow: hidden;
    /* Soft shadow yang elegan khas light-mode premium */
    box-shadow: 0 30px 60px rgba(0, 0, 0, 0.12), 0 10px 20px rgba(0, 0, 0, 0.08);
  }

  .floating-video-mask video {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  /* ── ARCHIVES INTERACTIVE ── */
  .archives-pure-section {
    padding: 10vh 5vw 20vh 5vw;
    background: var(--bg-pure);
    position: relative;
    z-index: 50;
  }

  .archive-header {
    display: flex;
    justify-content: space-between;
    font-family: var(--font-sans);
    font-size: 14px;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--fg-pure);
    opacity: 0.4;
    margin-bottom: 10vh;
  }

  .archive-pure-list {
    display: flex;
    flex-direction: column;
  }

  .archive-pure-row {
    position: relative;
    padding: 3vh 0;
    cursor: default;
    color: var(--fg-pure);
    transition: color 0.4s ease;
  }

  .archive-pure-row.dimmed {
    color: var(--fg-dim);
  }

  .archive-label-pure {
    font-family: var(--font-sans);
    font-size: clamp(24px, 4vw, 50px);
    font-weight: 700;
    letter-spacing: -0.02em;
    position: relative;
    z-index: 10; /* Teks harus selalu berada di atas gambar yang melayang */
  }

  /* MOZAIK ORGANIK */
  .archive-mozaic-inline {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 100%;
    height: 0;
    transform: translate(-50%, -50%);
    pointer-events: none;
    z-index: 5;
  }

  .archive-img-pure {
    position: absolute;
    width: clamp(150px, 20vw, 300px);
    height: auto;
    opacity: 0;
    transform: scale(0.8) translateY(30px);
    transition: all 0.7s cubic-bezier(0.16, 1, 0.3, 1);
    /* Shadow lembut untuk mengangkat gambar dari kanvas putih */
    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
    border-radius: 2px;
    overflow: hidden;
  }

  .archive-img-pure img,
  .archive-img-pure video {
    width: 100%;
    height: auto;
    display: block;
  }

  /* Posisi asimetris saat hover */
  .img-pos-0 { top: -150px; left: 15%; transition-delay: 0.0s; }
  .img-pos-1 { top: -50px; left: 45%; transition-delay: 0.05s; z-index: 6;}
  .img-pos-2 { top: -200px; right: 15%; transition-delay: 0.1s; }

  .archive-mozaic-inline.show .archive-img-pure {
    opacity: 1;
    transform: scale(1) translateY(0) rotate(random); /* Organik pop */
  }
  
  /* Sedikit rotasi pada gambar untuk menambah kesan organik / tidak kaku */
  .archive-mozaic-inline.show .img-pos-0 { transform: scale(1) translateY(0) rotate(-4deg); }
  .archive-mozaic-inline.show .img-pos-1 { transform: scale(1) translateY(0) rotate(2deg); }
  .archive-mozaic-inline.show .img-pos-2 { transform: scale(1) translateY(0) rotate(-2deg); }
`;