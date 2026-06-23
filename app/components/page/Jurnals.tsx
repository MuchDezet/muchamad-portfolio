"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// ─── Data ───────────────────────────────────────────────────────────────────
const JOURNAL_ENTRIES = [
  {
    date: "Oct 24, 2026",
    title: "The Architecture of Motion",
    category: "Development",
    href: "/journals/architecture-of-motion",
  },
  {
    date: "Aug 12, 2026",
    title: "Embracing Imperfection in UI",
    category: "Design",
    href: "/journals/embracing-imperfection",
  },
  {
    date: "Jun 05, 2026",
    title: "Beyond the Grid: Layouts that Breathe",
    category: "Typography",
    href: "/journals/beyond-the-grid",
  },
  {
    date: "Feb 18, 2026",
    title: "Crafting Digital Experiences at Scale",
    category: "Case Study",
    href: "/journals/crafting-digital-experiences",
  },
];

const HEADLINE = "Thoughts, explorations, and documented learnings on design, engineering, and the creative process.";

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
            className="journal-w-inner"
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

function JournalRow({
  entry,
  index,
}: {
  entry: (typeof JOURNAL_ENTRIES)[0];
  index: number;
}) {
  return (
    <div className="journal-row" data-row-index={index}>
      <span className="journal-row-label">{entry.date}</span>
      <div className="journal-row-detail">
        <a href={entry.href} className="journal-link">
          {entry.title}
        </a>
        <span className="journal-category">{entry.category}</span>
      </div>
    </div>
  );
}

// ─── Main component ─────────────────────────────────────────────────────────
export default function Journals() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const tweens: gsap.core.Tween[] = [];

    // Headline word reveal
    if (headlineRef.current) {
      const words = headlineRef.current.querySelectorAll<HTMLElement>(".journal-w-inner");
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

    // Journal rows staggered reveal
    if (rowsRef.current) {
      const rows = rowsRef.current.querySelectorAll<HTMLElement>(".journal-row");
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
    <section ref={sectionRef} className="journal-section">
      <div className="journal-wrapper">
        {/* ── Headline ── */}
        <div
          ref={headlineRef}
          className="journal-headline"
          style={{ perspective: "1000px" }}
        >
          <WordSplit text={HEADLINE} />
        </div>

        {/* ── Journal rows ── */}
        <div ref={rowsRef} className="journal-rows">
          {JOURNAL_ENTRIES.map((entry, index) => (
            <JournalRow key={entry.title} entry={entry} index={index} />
          ))}
        </div>
      </div>

      <style>{`
        .journal-section {
          width: 100%;
          min-height: 100vh;
          background: #fafafa;
          color: #0a0a0a;
          font-family: var(--font-family-sans);
          padding-top: clamp(140px, 18vh, 220px);
          padding-bottom: clamp(80px, 12vh, 140px);
          box-sizing: border-box;
        }

        .journal-wrapper {
          width: 100%;
          padding: 0 clamp(24px, 4vw, 72px);
          box-sizing: border-box;
        }

        /* ── Headline ── */
        .journal-headline {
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
        .journal-rows {
          display: flex;
          flex-direction: column;
          max-width: 1100px; /* Sedikit lebih lebar untuk menampung judul jurnal yang panjang */
          margin: 0 auto;
          width: 100%;
        }

        .journal-row {
          display: grid;
          grid-template-columns: clamp(100px, 18vw, 180px) 1fr;
          gap: clamp(24px, 4vw, 64px);
          padding: clamp(36px, 5vh, 56px) 0;
          align-items: start;
          border-top: 1px solid rgba(10, 10, 10, 0.08); /* Tambahan garis pemisah halus opsional */
        }

        .journal-row:first-child {
          border-top: none;
        }

        .journal-row-label {
          font-family: var(--font-family-mono);
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: rgba(10, 10, 10, 0.45);
          padding-top: clamp(6px, 0.6vw, 10px);
        }

        .journal-row-detail {
          display: flex;
          flex-direction: column;
          gap: clamp(8px, 1.2vh, 16px);
        }

        .journal-link {
          display: inline-block;
          font-family: var(--font-family-display);
          font-size: clamp(1.8rem, 4vw, 4.2rem);
          font-weight: 400;
          letter-spacing: -0.02em;
          color: #0a0a0a;
          text-decoration: none;
          line-height: 1.1;
          transition: opacity 0.35s ease, transform 0.35s ease;
          width: fit-content;
        }

        .journal-link:hover {
          opacity: 0.5;
          transform: translateX(12px);
        }

        .journal-category {
          font-family: var(--font-family-mono);
          font-size: 11px;
          color: rgba(10, 10, 10, 0.4);
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }

        /* ── Responsive ── */
        @media (max-width: 768px) {
          .journal-row {
            grid-template-columns: 1fr;
            gap: 12px;
            padding: clamp(28px, 4vh, 40px) 0;
          }

          .journal-row-label {
            padding-top: 0;
            margin-bottom: 4px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .journal-link {
            transition: none !important;
          }
        }
      `}</style>
    </section>
  );
}