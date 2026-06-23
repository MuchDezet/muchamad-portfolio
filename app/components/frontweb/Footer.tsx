"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { refreshScopedScrollTriggers } from "@/lib/scroll-trigger";
import WordmarkParticle from "./WordmarkParticle";

gsap.registerPlugin(ScrollTrigger);

const NAV_LINKS = [
  { label: "About", href: "/about", img: "/img/button/about.png" },
  { label: "Works", href: "/work", img: "/img/button/works.png" },
  { label: "Services", href: "/services", img: "/img/button/services.png" },
  { label: "Jurnals", href: "/jurnals", img: "/img/button/jurnal.png" },
  { label: "Contact", href: "/contact", img: "/img/button/contact.png" },
];

const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://www.instagram.com/muchdzf?igsh=MWZjN2wxMXVvenluMw==" },
  { label: "Behance", href: "https://www.behance.net/muchamafahrudi" },
  { label: "TikTok", href: "https://www.tiktok.com/@mumuchyst?_r=1&_t=ZS-97RCMGwB457" },
  { label: "Dribbble", href: "https://dribbble.com/belajar-dzaki" },
];

export default function Footer() {
  const [time, setTime] = useState("");
  const pathname = usePathname();
  const footerRef = useRef<HTMLElement>(null);
  const navGroup1Ref = useRef<HTMLDivElement>(null);
  const navGroup2Ref = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, "0");
      const m = String(now.getMinutes()).padStart(2, "0");
      const s = String(now.getSeconds()).padStart(2, "0");
      setTime(`${h}:${m}:${s}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // ── GSAP ENTRANCE ANIMATIONS (setup once — jangan reset saat navigasi) ──
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const ctx = gsap.context(() => {
      // Nav group 1 (Menu) — staggered slide up from bottom
      if (navGroup1Ref.current) {
        const items = navGroup1Ref.current.querySelectorAll<HTMLElement>('.footer__nav-list li');
        gsap.set(items, { y: 60, opacity: 0, filter: 'blur(8px)' });
        gsap.to(items, {
          y: 0, opacity: 1, filter: 'blur(0px)',
          duration: 1.2, stagger: 0.06, ease: 'expo.out',
          scrollTrigger: { trigger: navGroup1Ref.current, start: 'top 88%', toggleActions: 'play none none reverse' },
        });
        // Eyebrow
        const eyebrow = navGroup1Ref.current.querySelector<HTMLElement>('.footer__eyebrow');
        if (eyebrow) {
          gsap.set(eyebrow, { x: -30, opacity: 0, filter: 'blur(6px)' });
          gsap.to(eyebrow, {
            x: 0, opacity: 1, filter: 'blur(0px)', duration: 1.0, ease: 'power3.out',
            scrollTrigger: { trigger: navGroup1Ref.current, start: 'top 88%', toggleActions: 'play none none reverse' },
          });
        }
      }

      // Nav group 2 (Social) — staggered slide up from bottom
      if (navGroup2Ref.current) {
        const items2 = navGroup2Ref.current.querySelectorAll<HTMLElement>('.footer__nav-list li');
        gsap.set(items2, { y: 60, opacity: 0, filter: 'blur(8px)' });
        gsap.to(items2, {
          y: 0, opacity: 1, filter: 'blur(0px)',
          duration: 1.2, stagger: 0.06, ease: 'expo.out',
          scrollTrigger: { trigger: navGroup2Ref.current, start: 'top 88%', toggleActions: 'play none none reverse' },
        });
        const eyebrow2 = navGroup2Ref.current.querySelector<HTMLElement>('.footer__eyebrow');
        if (eyebrow2) {
          gsap.set(eyebrow2, { x: -30, opacity: 0, filter: 'blur(6px)' });
          gsap.to(eyebrow2, {
            x: 0, opacity: 1, filter: 'blur(0px)', duration: 1.0, ease: 'power3.out',
            scrollTrigger: { trigger: navGroup2Ref.current, start: 'top 88%', toggleActions: 'play none none reverse' },
          });
        }
      }

      // Copy block — slide in from right
      if (copyRef.current) {
        const paragraphs = copyRef.current.querySelectorAll<HTMLElement>('p, .footer__copy--email');
        gsap.set(paragraphs, { x: 40, opacity: 0, filter: 'blur(5px)' });
        gsap.to(paragraphs, {
          x: 0, opacity: 1, filter: 'blur(0px)',
          duration: 1.2, stagger: 0.08, ease: 'expo.out',
          scrollTrigger: { trigger: copyRef.current, start: 'top 88%', toggleActions: 'play none none reverse' },
        });
      }

      // Email link — slide up
      if (emailRef.current) {
        gsap.set(emailRef.current, { y: 30, opacity: 0, filter: 'blur(6px)' });
        gsap.to(emailRef.current, {
          y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.2, ease: 'power3.out',
          scrollTrigger: { trigger: emailRef.current, start: 'top 92%', toggleActions: 'play none none reverse' },
        });
      }

      // Wordmark — scale up from below
      if (wordmarkRef.current) {
        gsap.set(wordmarkRef.current, { y: 80, opacity: 0, scale: 0.9, filter: 'blur(10px)' });
        gsap.to(wordmarkRef.current, {
          y: 0, opacity: 1, scale: 1, filter: 'blur(0px)',
          duration: 1.6, ease: 'expo.out',
          scrollTrigger: { trigger: wordmarkRef.current, start: 'top 95%', toggleActions: 'play none none reverse' },
        });
      }

      // Bottom bar — fade in from below
      if (bottomRef.current) {
        gsap.set(bottomRef.current, { y: 20, opacity: 0, filter: 'blur(4px)' });
        gsap.to(bottomRef.current, {
          y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.0, ease: 'power3.out',
          scrollTrigger: { trigger: bottomRef.current, start: 'top 95%', toggleActions: 'play none none reverse' },
        });
      }
    }, footerRef.current ?? undefined);

    const timers = [
      refreshScopedScrollTriggers(footerRef.current, { delay: 100 }),
      refreshScopedScrollTriggers(footerRef.current, { delay: 600 }),
    ];

    return () => {
      timers.forEach((id) => id !== undefined && clearTimeout(id));
      ctx.revert();
    };
  }, []);

  // ── Refresh posisi ScrollTrigger saat halaman berubah (tanpa reset opacity) ──
  useEffect(() => {
    const root = footerRef.current;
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
    <footer ref={footerRef} className="footer" data-nav-theme="light">
      <div className="footer__upper">
        {/* Left col: navigation */}
        <nav className="footer__nav" aria-label="Footer navigation">
          <div ref={navGroup1Ref} className="footer__nav-group">
            <span className="footer__eyebrow">Menu</span>
            <ul className="footer__nav-list">
              {NAV_LINKS.map(({ label, href, img }) => (
                <li key={label}>
                  <a href={href} className="footer__link">
                    <div className="footer__link-img">
                      <img src={img} alt={`${label} hover`} />
                    </div>
                    <span className="footer__link-text">{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div ref={navGroup2Ref} className="footer__nav-group">
            <span className="footer__eyebrow">Social</span>
            <ul className="footer__nav-list">
              {SOCIAL_LINKS.map(({ label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    className="footer__link"
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* Right col: copy block */}
        <div ref={copyRef} className="footer__copy">
          <p>We are a creative studio based in Paris, Barcelona &amp; London.</p>
          <p className="footer__copy--cta">
            Big project? Crazy thought? Or just feel like chatting?
          </p>
          <p className="footer__copy--cta">Let&apos;s talk!</p>
          <div ref={emailRef} className="footer__copy--email">
            <a href="mailto:dzakirafa79@gmail.com" className="footer__link">
              <div className="footer__link-img">
                <img src="/img/button/email.png" alt="Email hover" />
              </div>
              <span className="footer__link-text">dzakirafa79@gmail.com</span>
            </a>
          </div>
          <p className="footer__copy--copyright">
            Copyright 2025
            <br />
            Muchdzf
          </p>
        </div>
      </div>

      {/* ── Wordmark ── */}
      <div ref={wordmarkRef} className="footer__wordmark-wrap" aria-hidden="true">
        <WordmarkParticle src="/img/photo/footer.png" />
      </div>

      {/* ── Bottom Bar ── */}
      <div ref={bottomRef} className="footer__bottom">
        <span className="footer__tagline">
          We craft bold design &amp; clean Webflow.
        </span>
        <div className="footer__meta">
          <span>Yogyakarta, Indonesia</span>
          <time className="footer__clock" aria-live="polite" aria-label="Current time">
            {time}
          </time>
        </div>
      </div>

      {/* ── Styles ── */}
      <style>{`
        .footer {
          background: #ffffff;
          color: #0a0a0a;
          width: 100%;
          box-sizing: border-box;
          border-top: 1px solid #0a0a0a;
        }

        /* ── Upper ── */
        .footer__upper {
          display: grid;
          grid-template-columns: auto 1fr;
          gap: 3rem;
          padding: 3.5rem 3.5rem 3.5rem 3.5rem;
        }

        /* ── Nav ── */
        .footer__nav {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
        }

        .footer__nav-group {
          display: flex;
          flex-direction: column;
        }

        .footer__eyebrow {
          font-family: var(--font-family-mono);
          font-size: 9px;
          font-weight: 500;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: #0a0a0a;
          opacity: 0.4;
          margin-bottom: 0.9rem;
          padding-bottom: 0.6rem;
          border-bottom: 1px solid #0a0a0a;
          border-bottom-color: rgba(10, 10, 10, 0.15);
        }

        .footer__nav-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
        }

        .footer__link {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-family-mono);
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #0a0a0a;
          text-decoration: none;
          line-height: 1.4;
          padding-left: 0.6rem;
          z-index: 1;
          perspective: 1200px;
        }

        /* Text layer */
        .footer__link-text {
          position: relative;
          z-index: 10;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          opacity: 1;
          transition: all 0.6s cubic-bezier(0.19, 1, 0.22, 1);
        }

        /* On hover: text fades & blurs away */
        .footer__link:hover .footer__link-text {
          opacity: 0;
          transform: translateY(-16px) scale(0.85);
          filter: blur(6px);
        }

        /* Image layer (hidden by default) */
        .footer__link-img {
          position: absolute;
          top: 50%;
          left: 50%;
          width: clamp(120px, 10vw, 180px);
          height: clamp(50px, 4vw, 70px);
          transform: translate(-50%, -50%) translateZ(-250px) rotateX(-65deg) rotateY(20deg) skewX(-15deg) scale(0.4);
          opacity: 0;
          filter: blur(20px) brightness(1.6);
          z-index: 1;
          pointer-events: none;
          transform-origin: center center;
          transition:
            opacity 0.4s cubic-bezier(0.215, 0.610, 0.355, 1),
            filter 0.5s ease,
            transform 0.85s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          overflow: visible;
        }

        /* On hover: image pops forward */
        .footer__link:hover .footer__link-img {
          opacity: 1;
          filter: blur(0px) brightness(1);
          transform: translate(-50%, -50%) translateZ(0) rotateX(0deg) rotateY(0deg) skewX(0deg) scale(1.15);
          animation: footerWebGLWobble 4s ease-in-out infinite alternate;
          animation-delay: 0.85s;
        }

        .footer__link-img img {
          object-fit: contain;
          width: 100%;
          height: 100%;
          display: block;
          transform: scale(1.8) rotate(-10deg);
          transition: transform 0.9s cubic-bezier(0.19, 1, 0.22, 1);
        }

        .footer__link:hover .footer__link-img img {
          transform: scale(1.05) rotate(0deg);
        }

        @keyframes footerWebGLWobble {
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

        .footer__link:focus-visible {
          outline: 1px solid #0a0a0a;
          outline-offset: 4px;
        }

        /* ── Copy block ── */
        .footer__copy {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          font-family: var(--font-family-mono);
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          line-height: 1.9;
          color: #0a0a0a;
          margin-left: auto;
          text-align: right;
        }

        .footer__copy p,
        .footer__copy--email {
          margin: 0;
        }

        .footer__copy--cta {
          margin-top: 0.9rem !important;
        }

        .footer__copy--email {
          margin-top: 1rem !important;
          padding-top: 1rem;
          border-top: 1px solid rgba(10, 10, 10, 0.15);
        }

        .footer__copy--email .footer__link {
          font-size: 12px;
        }

        .footer__copy--email .footer__link-img {
          width: clamp(260px, 22vw, 360px);
          height: clamp(110px, 9vw, 150px);
        }

        .footer__copy--copyright {
          margin-top: 1.5rem !important;
          font-size: 9.5px;
          letter-spacing: 0.12em;
          line-height: 1.7;
          opacity: 0.55;
        }

        .footer__upper, .footer__bottom {
          position: relative;
          z-index: 10;
        }

        /* ── Wordmark ── */
        .footer__wordmark-wrap {
          width: 100%;
          overflow: hidden;
          user-select: none;
          margin-top: -32vw;
          margin-bottom: -2vw;
          position: relative;
          z-index: 0;
          pointer-events: none;
        }

        .footer__wordmark-wrap img,
        .footer__wordmark-wrap canvas {
          width: 100%;
          height: auto;
          display: block;
        }

        /* ── Bottom bar ── */
        .footer__bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.9rem 3.5rem 1rem 2rem;
          margin-left: 0;
          border-top: 1px solid #0a0a0a;
        }

        .footer__tagline {
          margin-left: 0;
          padding-left: 0;
        }

        .footer__tagline,
        .footer__meta {
          font-family: var(--font-family-mono);
          font-size: 9.5px;
          font-weight: 500;
          letter-spacing: 0.13em;
          text-transform: uppercase;
          color: #0a0a0a;
        }

        .footer__meta {
          display: flex;
          gap: 2.5rem;
          align-items: center;
        }

        .footer__clock {
          font-variant-numeric: tabular-nums;
          letter-spacing: 0.08em;
        }

        /* ── Responsive ── */
        @media (max-width: 768px) {
          .footer__upper {
            grid-template-columns: 1fr;
            gap: 2.5rem;
            padding: 2.75rem 1.5rem 2.5rem;
          }

          .footer__nav {
            grid-template-columns: 2fr 2fr;
            gap: 2.5rem;
          }

          .footer__copy {
            max-width: none;
          }

          .footer__bottom {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.5rem;
            padding: 0.9rem 1.5rem 1.1rem;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .footer__link,
          .footer__link-text,
          .footer__link-img,
          .footer__link-img img {
            transition: none !important;
            animation: none !important;
          }
        }
      `}</style>
    </footer>
  );
}