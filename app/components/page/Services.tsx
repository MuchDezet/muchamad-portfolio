"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// ─── Data ───────────────────────────────────────────────────────────────────
const SERVICES = [
  {
    id: "brand-identity",
    label: "Brand Identity",
    title: "Brand Identity",
    description:
      "Your brand is the silent ambassador of your project. It shapes perception, builds trust, and creates a visual language that audiences recognize and remember at another level. We develop brand identities that are intentional, timeless, and aligned with your architectural and commercial goals. Built to elevate every touchpoint.",
    projects: [
      { title: "West Island", image: "/img/portfolio/sunset.png", wide: false },
      { title: "Palácio do Comércio", image: "/img/portfolio/manna.png", wide: false },
    ],
    steps: ["DISCOVER", "DEFINE", "DESIGN", "APPLY"],
  },
  {
    id: "images",
    label: "Images",
    title: "Images",
    description:
      "Still images are often your audience's first encounter, and there's only one chance to make it unforgettable. From architectural photography to meticulously crafted CGI, we create visuals that capture both precision and emotion. By blending artistic direction with technical mastery, every image we produce feels cinematic, authentic, and deeply aligned with your vision.",
    projects: [
      { title: "Nomad Eden", image: "/img/portfolio/lumena.png", wide: false },
      { title: "West Island", image: "/img/portfolio/ines.png", wide: false },
    ],
    steps: ["CONCEPT", "MODEL & LIGHT", "REFINE", "DELIVER"],
  },
  {
    id: "film",
    label: "Film",
    title: "Film",
    description:
      "Film activates emotion like no other medium. It brings architecture to life, allowing viewers to feel a space, not just see it. We create short films, teasers, and documentaries that blend rhythm, light, and narrative, designed to move audiences and amplify your project's impact.",
    projects: [
      { title: "Palácio do Comércio", image: "/img/portfolio/buana.png", wide: false },
      { title: "Le Mirage", image: "/img/portfolio/manna.png", wide: false },
    ],
    steps: ["CONCEPT", "SCRIPT & STYLEFRAME", "PRODUCTION", "DELIVERY"],
  },
  {
    id: "immersive-experiences",
    label: "Immersive Experiences",
    title: "Immersive Experiences",
    description:
      "Interaction transforms viewers into active participants. Our bespoke applications deliver immersive journeys where users can navigate layouts, switch units, and explore finishes in real time, experiencing the project as if it were already theirs. Every interface is designed to turn complexity into clarity, uniting refined aesthetics with intelligent functionality to elevate sales, launches, and engagement.",
    projects: [
      { title: "Nomad Eden", image: "/img/portfolio/lumena.png", wide: false },
      { title: "Le Mirage", image: "/img/portfolio/ines.png", wide: false },
    ],
    steps: ["UX PLANNING", "INTERFACE DESIGN", "DEVELOPMENT", "LAUNCH SUPPORT"],
  },
  {
    id: "website-design",
    label: "Website Design",
    title: "Website Design",
    description:
      "Your website is more than a digital brochure; it is your brand's flagship. When built with purpose, it informs, persuades, and converts. We craft custom-designed websites with seamless UX, striking visuals, and a clear narrative that positions your project for genuine impact.",
    projects: [{ title: "Le Mirage", image: "/img/portfolio/sunset.png", wide: true }],
    steps: ["STRUCTURE", "DESIGN", "DEVELOPMENT", "LAUNCH"],
  },
  {
    id: "marketing-consultancy",
    label: "Marketing Consultancy",
    title: "Marketing Consultancy",
    description:
      "Behind every great project there is a sharp strategy. We help define positioning, audience, and messaging that align with your vision and market potential. Through research, insight, and creative planning, we develop strategic roadmaps that enhance visibility, drive engagement, and prepare your launch for lasting impact.",
    projects: [{ title: "Marketing Overview", image: "/img/photo/anjas.png", wide: true }],
    steps: ["DISCOVERY & RESEARCH", "BRAND POSITIONING", "STRATEGIC ROADMAP", "EXECUTION SUPPORT"],
  },
];

// ─── Helpers ────────────────────────────────────────────────────────────────
function ProjectCard({ project }: { project: (typeof SERVICES)[0]["projects"][0] }) {
  return (
    <div className={`mino-card ${project.wide ? "mino-card-wide" : ""}`}>
      <div className="mino-card-img-wrapper">
        <Image
          src={project.image}
          alt={project.title || "Project Image"}
          fill
          style={{ objectFit: "cover" }}
          sizes="100vw"
        />
      </div>
      {project.title && <div className="mino-card-title">{project.title}</div>}
    </div>
  );
}

// ─── Main component ─────────────────────────────────────────────────────────
export default function Services() {
  const sectionsRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState(SERVICES[0].id);

  // Smooth Scroll handler
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const targetElement = document.getElementById(id);
    if (targetElement) {
      const yOffset = -80; 
      const y = targetElement.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    const triggers: ScrollTrigger[] = [];
    SERVICES.forEach((svc) => {
      const el = document.getElementById(svc.id);
      if (!el) return;
      
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: "top 40%", 
          end: "bottom 40%",
          onEnter: () => setActiveId(svc.id),
          onEnterBack: () => setActiveId(svc.id),
        })
      );
    });

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, []);

  return (
    <>
      <style>{`
        :root {
          --bg-color: #fafafa;
          --text-main: #111111;
          --text-muted: #888888;
          --line-color: #e5e5e5;
        }

        .services-page {
          background-color: var(--bg-color);
          color: var(--text-main);
          font-family: var(--font-family-sans);
          min-height: 100vh;
          padding-bottom: 120px;
        }

        /* ── Perubahan Utama: Kontainer Menjadi Full Width ── */
        .wrapper {
          width: 100%;
          max-width: 100%; /* Menghapus batasan 1600px agar edge-to-edge */
          margin: 0;
          padding: 0 4vw; /* Margin aman di sisi kiri dan kanan layar */
          box-sizing: border-box;
        }

        /* ── Hero Section ── */
        .hero {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding-top: 150px;
          padding-bottom: 100px;
        }
        .hero h1 {
          font-size: clamp(3rem, 7vw, 6rem);
          font-weight: 500;
          letter-spacing: -0.03em;
          margin: 0;
          line-height: 1;
        }
        .hero p {
          max-width: 280px;
          color: var(--text-muted);
          font-size: 1.125rem;
          line-height: 1.4;
          text-align: right;
          margin: 0;
          margin-top: 10px;
        }

        /* ── Main Grid Layout ── */
        .main-layout {
          display: flex;
          gap: 5vw;
          align-items: flex-start;
          position: relative;
          width: 100%;
        }

        /* ── Sidebar Sticky (Kiri) ── */
        .sidebar {
          width: 240px;
          flex-shrink: 0;
          position: sticky;
          top: 120px; 
          display: flex;
          flex-direction: column;
        }
        
        .sidebar-header {
          font-size: 0.8rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 24px;
        }

        .sidebar nav {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .sidebar a {
          text-decoration: none;
          color: var(--text-muted);
          font-size: 1rem;
          font-weight: 400;
          transition: color 0.2s ease, font-weight 0.2s ease;
        }

        .sidebar a:hover {
          color: var(--text-main);
        }

        .sidebar a.active {
          color: var(--text-main);
          font-weight: 500;
        }

        /* ── Konten Utama (Kanan) ── */
        .content-area {
          flex-grow: 1;
          min-width: 0; 
        }

        .section-block {
          margin-bottom: 160px;
        }

        /* ── Header Section ── */
        .section-header-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 5vw;
          margin-bottom: 60px;
          align-items: start;
        }

        .section-title {
          font-size: clamp(2.5rem, 4.5vw, 4rem);
          font-weight: 400;
          letter-spacing: -0.02em;
          margin: 0;
          line-height: 1.1;
        }

        .section-desc {
          font-size: 1.05rem;
          line-height: 1.6;
          color: #222;
          margin: 0;
          max-width: 100%;
        }

        /* ── Grid Gambar Full Width ── */
        .projects-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 30px; /* Jarak antar kolom grid diperlebar agar seimbang dengan full-width */
          margin-bottom: 60px;
        }
        
        .projects-grid:has(> .mino-card-wide:only-child) {
          grid-template-columns: 1fr;
        }

        .mino-card {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .mino-card-wide {
          grid-column: span 2;
        }

        .mino-card-img-wrapper {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 10; 
          background-color: #eee;
          overflow: hidden;
        }

        .mino-card-wide .mino-card-img-wrapper {
          aspect-ratio: 21 / 9; /* Sangat lebar & sinematik untuk item single/wide */
        }

        .mino-card-title {
          font-size: 0.95rem;
          font-weight: 400;
          color: var(--text-main);
        }

        /* ── Steps List ── */
        .steps-container {
          display: flex;
          flex-direction: column;
        }

        .step-item {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 24px 0;
          border-top: 1px solid var(--line-color);
          font-size: 0.85rem;
          letter-spacing: 0.05em;
          color: #222;
        }

        .steps-container .step-item:last-child {
          border-bottom: 1px solid var(--line-color);
        }

        .step-icon {
          font-size: 1.2rem;
          font-weight: 300;
          line-height: 1;
        }

        /* ── Responsive Mobile ── */
        @media (max-width: 1024px) {
          .main-layout {
            flex-direction: column;
          }
          .sidebar {
            display: none; 
          }
          .section-header-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }
        }

        @media (max-width: 768px) {
          .wrapper {
            padding: 0 6vw; /* Padding sedikit lebih tebal di perangkat mobile */
          }
          .hero {
            flex-direction: column;
            gap: 24px;
            padding-top: 100px;
          }
          .hero p {
            text-align: left;
          }
          .projects-grid {
            grid-template-columns: 1fr;
            gap: 20px;
          }
          .mino-card-wide {
            grid-column: span 1;
          }
        }
      `}</style>

      <div className="services-page">
        <div className="wrapper">
          
          {/* ── Hero ── */}
          <header className="hero">
            <h1>Services</h1>
            <p>…this is where it expands — not where it ends.</p>
          </header>

          {/* ── Main Layout ── */}
          <div className="main-layout">
            
            {/* Sidebar Sticky (Kiri) */}
            <aside className="sidebar">
              <div className="sidebar-header">Services</div>
              <nav>
                {SERVICES.map((svc) => (
                  <a
                    key={svc.id}
                    href={`#${svc.id}`}
                    onClick={(e) => handleNavClick(e, svc.id)}
                    className={activeId === svc.id ? "active" : ""}
                  >
                    {svc.label}
                  </a>
                ))}
              </nav>
            </aside>

            {/* Konten Scroll (Kanan) */}
            <div className="content-area" ref={sectionsRef}>
              {SERVICES.map((svc) => (
                <section key={svc.id} id={svc.id} className="section-block">
                  
                  {/* Grid Kolom untuk Judul & Text */}
                  <div className="section-header-grid">
                    <h2 className="section-title">{svc.title}</h2>
                    <p className="section-desc">{svc.description}</p>
                  </div>

                  {/* Image Grid */}
                  <div className="projects-grid">
                    {svc.projects.map((project, i) => (
                      <ProjectCard key={i} project={project} />
                    ))}
                  </div>

                  {/* List Steps */}
                  <div className="steps-container">
                    {svc.steps.map((step, i) => (
                      <div className="step-item" key={i}>
                        <span className="step-icon">+</span>
                        <span className="step-text">{step}</span>
                      </div>
                    ))}
                  </div>

                </section>
              ))}
            </div>

          </div>
        </div>
      </div>
    </>
  );
}