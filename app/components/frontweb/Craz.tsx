'use client';

import { useRef, useEffect, useState } from 'react';
import { 
  motion, 
  useMotionValue, 
  useSpring, 
  useTransform, 
  useInView,
  useVelocity
} from 'framer-motion';

/* ─────────────────────────────────────────────
   TYPES
───────────────────────────────────────────── */
interface ParallaxItemProps {
  children: React.ReactNode;
  depth?: number;
  className?: string;
  style?: React.CSSProperties;
}

/* ─────────────────────────────────────────────
   PARALLAX WRAPPER
───────────────────────────────────────────── */
function ParallaxItem({ children, depth = 0.5, className = '', style }: ParallaxItemProps) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 50, stiffness: 100, mass: 1 };
  const springX = useSpring(mouseX, springConfig);
  const springY = useSpring(mouseY, springConfig);

  const x = useTransform(springX, (v) => v * depth * 40);
  const y = useTransform(springY, (v) => v * depth * 40);

  useEffect(() => {
    const handleMouse = (e: MouseEvent) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      mouseX.set((e.clientX - cx) / cx);
      mouseY.set((e.clientY - cy) / cy);
    };
    window.addEventListener('mousemove', handleMouse);
    return () => window.removeEventListener('mousemove', handleMouse);
  }, [mouseX, mouseY]);

  return (
    <motion.div className={className} style={{ x, y, ...style }}>
      {children}
    </motion.div>
  );
}

/* ─────────────────────────────────────────────
   ANIMATED REVEAL
───────────────────────────────────────────── */
function AnimatedReveal({
  children,
  delay = 0,
  direction = 'up',
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-10% 0px -10% 0px' });

  const directionMap = {
    up: { y: 100, x: 0 },
    down: { y: -100, x: 0 },
    left: { x: 100, y: 0 },
    right: { x: -100, y: 0 },
  };

  return (
    <div ref={ref} style={{ overflow: 'hidden' }} className={className}>
      <motion.div
        initial={{ opacity: 0, ...directionMap[direction] }}
        animate={isInView ? { opacity: 1, x: 0, y: 0 } : {}}
        transition={{
          duration: 1.4,
          delay,
          ease: [0.76, 0, 0.24, 1] as const,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   LOGO COMPONENT
───────────────────────────────────────────── */
function BlitLogo({ depth }: { depth: number }) {
  return (
    <ParallaxItem depth={depth}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        fontFamily: 'var(--font-family-sans)',
        fontSize: 24,
        fontWeight: 700,
        color: '#111',
        letterSpacing: '-0.04em',
        userSelect: 'none',
      }}>
        <span>o.</span>
        <span>/</span>
      </div>
    </ParallaxItem>
  );
}

/* ─────────────────────────────────────────────
   SMOOTH HOVER FOLLOWER — CLEAN & PROFESSIONAL
───────────────────────────────────────────── */
function ImageHoverFollower({ children, hoverImagePath }: { children: React.ReactNode; hoverImagePath: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  // Raw mouse coordinates relative to the container
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Super smooth spring configuration for that premium feel
  const springConfig = { damping: 25, stiffness: 150, mass: 0.5 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // Calculate velocity to add a subtle rotation (WebGL style dynamic feel)
  const velocityX = useVelocity(smoothX);
  const rotation = useTransform(velocityX, [-800, 800], [-15, 15]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseMove={handleMouseMove}
      style={{ 
        position: 'relative', 
        width: '100%', 
        height: '100%', 
        overflow: 'hidden',
        // Mouse tetap dibiarkan auto/muncul
        cursor: 'auto' 
      }}
    >
      {/* Base Image */}
      {children}

      {/* Floating Follower Image */}
      <motion.div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          x: smoothX,
          y: smoothY,
          rotate: rotation,
          pointerEvents: 'none', // Memastikan tidak mengganggu interaksi mouse
          zIndex: 10,
          // Transisi elegan saat hover in/out
          opacity: isHovered ? 1 : 0,
          scale: isHovered ? 1 : 0.5,
        }}
        transition={{
          opacity: { duration: 0.4, ease: 'easeOut' },
          scale: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const }
        }}
      >
        <div style={{
          transform: 'translate(-50%, -50%)', // Centering gambar tepat di tengah kursor
          width: '120px', // Ukuran bisa disesuaikan
          height: '120px',
        }}>
          <img
            src={hoverImagePath}
            alt="hover overlay"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              // Opsional: mixBlendMode untuk memberikan kesan menyatu
              mixBlendMode: 'difference',
              filter: 'invert(1)' // Menyesuaikan jika gambar gelap dan butuh kontras
            }}
          />
        </div>
      </motion.div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────── */
export default function Craz() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return <section style={{ width: '100%', minHeight: '100vh', backgroundColor: '#ffffff' }} />;
  }

  return (
    <section
      id="craz-section"
      data-nav-theme="light"
      style={{
        position: 'relative',
        width: '100%',
        backgroundColor: '#ffffff',
        paddingTop: '6vw',
        paddingBottom: '12vw',
      }}
    >
      {/* HEADER BLOCK */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        padding: '0 4vw',
        width: '100%',
        marginBottom: '4vw',
      }}>
        <AnimatedReveal delay={0.1}>
          <BlitLogo depth={0.2} />
        </AnimatedReveal>
        <AnimatedReveal delay={0.2} direction="left">
          <p style={{
            fontFamily: 'var(--font-family-sans)',
            fontSize: 11,
            textTransform: 'uppercase',
            letterSpacing: '0.2em',
            color: '#666',
            margin: 0,
          }}>
            [ ARCHIVE 2026 ]
          </p>
        </AnimatedReveal>
      </div>

      {/* ABSTRACT HERO GRID (Section 1) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(12, 1fr)',
        width: '100%',
        padding: '0 4vw',
        gap: '2vw',
        alignItems: 'end',
      }}>
        <div style={{ gridColumn: '1 / span 3', marginBottom: '8vw' }}>
          <AnimatedReveal delay={0.3}>
            <p style={{
              fontFamily: 'var(--font-family-sans)',
              fontSize: 'clamp(14px, 1.2vw, 20px)',
              lineHeight: 1.4,
              color: '#111',
              fontWeight: 300,
            }}>
              flying over the<br />virtual skies — poetics of interference
            </p>
          </AnimatedReveal>
        </div>

        <div style={{ gridColumn: '4 / span 5', position: 'relative', zIndex: 2 }}>
          <AnimatedReveal delay={0.1} direction="up">
            <ParallaxItem depth={0.3}>
              <div style={{ width: '100%', aspectRatio: '0.7', overflow: 'hidden' }}>
                <ImageHoverFollower hoverImagePath="/img/button/2.png">
                  <img
                    src="/img/craz/manna.png"
                    alt="Sculpture"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </ImageHoverFollower>
              </div>
            </ParallaxItem>
          </AnimatedReveal>
        </div>

        <div style={{ gridColumn: '10 / span 3', alignSelf: 'flex-start', marginTop: '-4vw' }}>
          <AnimatedReveal delay={0.4} direction="right">
            <ParallaxItem depth={0.6}>
              <div style={{ width: '100%', aspectRatio: '1', overflow: 'hidden' }}>
                <ImageHoverFollower hoverImagePath="/img/button/2.png">
                  <img
                    src="/img/craz/lumena.png"
                    alt="Light Art"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </ImageHoverFollower>
              </div>
            </ParallaxItem>
          </AnimatedReveal>
        </div>
      </div>

      {/* MASSIVE BRUTALIST TYPOGRAPHY SECTION (Section 2) */}
      <div style={{ position: 'relative', width: '100%', margin: '12vw 0' }}>
        <div style={{ padding: '0 4vw', zIndex: 1, position: 'relative' }}>
          <AnimatedReveal delay={0.1}>
            <h2 style={{
              fontFamily: 'var(--font-family-sans)',
              fontSize: 'clamp(48px, 8.5vw, 160px)',
              fontWeight: 500,
              lineHeight: 0.95,
              color: '#111',
              letterSpacing: '-0.04em',
              margin: 0,
              textTransform: 'lowercase',
            }}>
              the intersection<br />
              <span style={{ paddingLeft: '8vw' }}>between design,</span><br />
              art, & tech.
            </h2>
          </AnimatedReveal>
        </div>

        <div style={{ position: 'absolute', right: '8vw', top: '-6vw', width: '18vw', zIndex: 3 }}>
          <AnimatedReveal delay={0.3} direction="up">
            <ParallaxItem depth={0.8}>
              <div style={{ width: '100%', aspectRatio: '1', overflow: 'hidden', }}>
                <ImageHoverFollower hoverImagePath="/img/button/2.png">
                  <img
                    src="/img/craz/buana.png"
                    alt="Installation"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </ImageHoverFollower>
              </div>
              <p style={{
                fontFamily: 'var(--font-family-sans)',
                fontSize: 9,
                marginTop: 12,
                letterSpacing: '0.05em',
                lineHeight: 1.4
              }}>
                01 // ECHOES LIVING INSTALLATION
              </p>
            </ParallaxItem>
          </AnimatedReveal>
        </div>
      </div>

      {/* ASYMMETRIC SCATTERED IMAGES CONTAINER (Section 3) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(12, 1fr)',
        width: '100%',
        padding: '0 4vw',
        gap: '4vw',
      }}>
        <div style={{ gridColumn: '1 / span 6', marginTop: '-2vw' }}>
          <AnimatedReveal delay={0.2} direction="left">
            <ParallaxItem depth={0.2}>
              <div style={{ width: '100%', aspectRatio: '1.4', overflow: 'hidden' }}>
                <ImageHoverFollower hoverImagePath="/img/button/2.png">
                  <img
                    src="/img/craz/getall.png"
                    alt="Concert"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </ImageHoverFollower>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
                <span style={{ fontFamily: 'var(--font-family-mono)', fontSize: 10, color: '#111', fontWeight: 'bold' }}>REACTIVE DANCE</span>
                <span style={{ fontFamily: 'var(--font-family-mono)', fontSize: 10, color: '#999' }}>PROJECT — 02</span>
              </div>
            </ParallaxItem>
          </AnimatedReveal>
        </div>

        <div style={{ gridColumn: '8 / span 4', marginTop: '8vw' }}>
          <AnimatedReveal delay={0.3} direction="up">
            <ParallaxItem depth={0.5}>
              <div style={{ width: '100%', aspectRatio: '0.85', overflow: 'hidden' }}>
                <ImageHoverFollower hoverImagePath="/img/button/2.png">
                  <img
                    src="/img/craz/sunset.png"
                    alt="Human Interaction"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </ImageHoverFollower>
              </div>
            </ParallaxItem>
          </AnimatedReveal>
        </div>
      </div>

      {/* BOTTOM LAYOUT — CLOSING STATEMENT (Section 4) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(12, 1fr)',
        width: '100%',
        padding: '10vw 4vw 0',
        gap: '2vw',
        alignItems: 'start'
      }}>
        <div style={{ gridColumn: '2 / span 3', opacity: 1 }}>
          <AnimatedReveal delay={0.2}>
            <ParallaxItem depth={0.4}>
              <div style={{ width: '100%', height: '100%', overflow: 'hidden' }}>
                <ImageHoverFollower hoverImagePath="/img/button/2.png">
                  <img
                    src="/img/portfolio/ines.png"
                    alt="Diagonal Graphic"
                    style={{ width: '100%', height: 'auto', objectFit: 'contain' }}
                  />
                </ImageHoverFollower>
              </div>
            </ParallaxItem>
          </AnimatedReveal>
        </div>

        <div style={{ gridColumn: '6 / span 7', textAlign: 'right' }}>
          <AnimatedReveal delay={0.1} direction="right">
            <h3 style={{
              fontFamily: 'var(--font-family-sans)',
              fontSize: 'clamp(32px, 5vw, 80px)',
              fontWeight: 400,
              lineHeight: 1.1,
              color: '#111',
              letterSpacing: '-0.03em',
              margin: 0,
            }}>
              interaction.<br />
              meets human<br />
              interaction.
            </h3>
          </AnimatedReveal>

          <AnimatedReveal delay={0.3}>
            <p style={{
              fontFamily: 'var(--font-family-sans)',
              fontSize: 12,
              lineHeight: 1.6,
              color: '#666',
              marginTop: '3vw',
              maxWidth: '300px',
              marginLeft: 'auto',
            }}>
              BMW – C3 partner convention<br />
              Opening Ceremony Studio Production
            </p>
          </AnimatedReveal>
        </div>
      </div>
    </section>
  );
}