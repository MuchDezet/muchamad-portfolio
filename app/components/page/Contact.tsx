"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// ─── Data ───────────────────────────────────────────────────────────────────
const CONTACT_GROUPS = [
  {
    label: "General",
    email: "dzakirafa79@gmail.com",
    tel: "+62 813 1508 1316",
  },
  {
    label: "Projects",
    email: "hello@muchdzf.com",
    tel: "+62 813 1508 1316",
  },
  {
    label: "Social",
    links: [
      { label: "Instagram", href: "https://www.instagram.com/muchdzf?igsh=MWZjN2wxMXVvenluMw==" },
      { label: "TikTok", href: "https://www.tiktok.com/@mumuchyst?_r=1&_t=ZS-97RCMGwB457 " },
      { label: "Dribble", href: "https://www.dribbble.com/belajar-dzaki" },
      { label: "Behance", href: "https://www.behance.net/muchamafahrudi" },
    ],
  },
];

const HEADLINE = "Muchamad Dzaki is a creative digital studio driven by clarity, craft, and curiosity — shaping thoughtful products and experiences at every scale.";

// ─── Helpers ────────────────────────────────────────────────────────────────
function WordSplit({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {text.split(" ").map((word, i, arr) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            overflow: "hidden",
            verticalAlign: "bottom",
            paddingBottom: "0.22em",
            paddingTop: "0.1em",
          }}
        >
          <span
            className="contact-w-inner"
            style={{ display: "inline-block", transformOrigin: "top left" }}
          >
            {word}
            {i < arr.length - 1 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
    </span>
  );
}

function ContactRow({
  group,
  index,
}: {
  group: (typeof CONTACT_GROUPS)[0];
  index: number;
}) {
  return (
    <div className="contact-row" data-row-index={index}>
      <span className="contact-row-label">{group.label}</span>
      <div className="contact-row-detail">
        {group.email && (
          <a href={`mailto:${group.email}`} className="contact-link contact-email">
            {group.email}
          </a>
        )}
        {group.tel && (
          <a href={`tel:${group.tel.replace(/\s/g, "")}`} className="contact-link contact-tel">
            {group.tel}
          </a>
        )}
        {group.links && (
          <div className="contact-social">
            {group.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link contact-social-link"
              >
                {link.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main component ─────────────────────────────────────────────────────────
export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const tweens: gsap.core.Tween[] = [];

    // Headline word reveal
    if (headlineRef.current) {
      const words = headlineRef.current.querySelectorAll<HTMLElement>(".contact-w-inner");
      gsap.set(words, { y: "120%", opacity: 0, rotationX: -60, filter: "blur(8px)" });
      tweens.push(
        gsap.to(words, {
          y: "0%",
          opacity: 1,
          rotationX: 0,
          filter: "blur(0px)",
          duration: 1.5,
          stagger: 0.025,
          ease: "expo.out",
          scrollTrigger: {
            trigger: headlineRef.current,
            start: "top 82%",
            toggleActions: "play none none reverse",
          },
        }) as gsap.core.Tween
      );
    }

    // Contact rows staggered reveal
    if (rowsRef.current) {
      const rows = rowsRef.current.querySelectorAll<HTMLElement>(".contact-row");
      gsap.set(rows, { y: 60, opacity: 0, filter: "blur(6px)" });
      tweens.push(
        gsap.to(rows, {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 1.2,
          stagger: 0.12,
          ease: "expo.out",
          scrollTrigger: {
            trigger: rowsRef.current,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }) as gsap.core.Tween
      );
    }

    return () => {
      tweens.forEach((t) => t.kill());
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <section ref={sectionRef} className="contact-section">
      <div className="contact-wrapper">
        {/* ── Headline ── */}
        <div
          ref={headlineRef}
          className="contact-headline"
          style={{ perspective: "1000px" }}
        >
          <WordSplit text={HEADLINE} />
        </div>

        {/* ── Contact rows ── */}
        <div ref={rowsRef} className="contact-rows">
          {CONTACT_GROUPS.map((group, index) => (
            <ContactRow key={group.label} group={group} index={index} />
          ))}
        </div>

      </div>

      <style>{`
        .contact-section {
          width: 100%;
          min-height: 100vh;
          background: #ffffff;
          color: #0a0a0a;
          font-family: var(--font-family-sans);
          padding-top: clamp(140px, 18vh, 220px);
          padding-bottom: clamp(80px, 12vh, 140px);
          box-sizing: border-box;
        }

        .contact-wrapper {
          width: 100%;
          padding: 0 clamp(24px, 4vw, 72px);
          box-sizing: border-box;
        }

        /* ── Headline ── */
        .contact-headline {
          font-family: var(--font-family-display);
          font-size: clamp(2.4rem, 6.2vw, 7.5rem);
          font-weight: 400;
          line-height: 1.02;
          letter-spacing: -0.03em;
          color: #0a0a0a;
          max-width: 95vw;
          margin-bottom: clamp(72px, 10vh, 120px);
        }

        /* ── Rows ── */
        .contact-rows {
          display: flex;
          flex-direction: column;
          max-width: 960px;
          margin: 0 auto;
          width: 100%;
        }

        .contact-row {
          display: grid;
          grid-template-columns: clamp(100px, 18vw, 180px) 1fr;
          gap: clamp(24px, 4vw, 64px);
          padding: clamp(36px, 5vh, 56px) 0;
          align-items: start;
        }

        .contact-row-label {
          font-family: var(--font-family-mono);
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: rgba(10, 10, 10, 0.45);
          padding-top: clamp(6px, 0.6vw, 10px);
        }

        .contact-row-detail {
          display: flex;
          flex-direction: column;
          gap: clamp(8px, 1.2vh, 14px);
        }

        .contact-link {
          display: inline-block;
          font-family: var(--font-family-display);
          font-size: clamp(1.6rem, 3.4vw, 3.6rem);
          font-weight: 400;
          letter-spacing: -0.02em;
          color: #0a0a0a;
          text-decoration: none;
          line-height: 1.15;
          transition: opacity 0.35s ease, transform 0.35s ease;
          width: fit-content;
        }

        .contact-link:hover {
          opacity: 0.5;
          transform: translateX(8px);
        }

        .contact-social {
          display: flex;
          flex-wrap: wrap;
          gap: clamp(18px, 3vw, 40px);
        }

        .contact-social-link {
          font-size: clamp(1.4rem, 2.8vw, 2.8rem);
        }

        /* ── Responsive ── */
        @media (max-width: 768px) {
          .contact-row {
            grid-template-columns: 1fr;
            gap: 18px;
          }

          .contact-row-label {
            padding-top: 0;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .contact-link {
            transition: none !important;
          }
        }
      `}</style>
    </section>
  );
}
