"use client";

import React, { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useTransitionContext } from "./TransitionContext";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";

// ─────────────────────────────────────────────────────────────────────────────
// WEBGL SHADER: 3D RAYMARCHED INFINITE GYROID LATTICE
// ─────────────────────────────────────────────────────────────────────────────
const fragmentShader = `
uniform float uTime;
uniform vec2 uMouse;
uniform vec2 uResolution;
uniform float uHoverIntensity;

varying vec2 vUv;

#define MAX_STEPS 70
#define MAX_DIST 12.0
#define SURF_DIST 0.005

mat2 rot(float a) {
    float s = sin(a), c = cos(a);
    return mat2(c, -s, s, c);
}

float sdGyroid(vec3 p) {
    float scale = 2.5;
    p *= scale;
    float d = abs(dot(sin(p), cos(p.zxy))) / scale;
    return d - 0.02;
}

vec2 map(vec3 p) {
    float t = uTime * 0.2 + uHoverIntensity * 0.8;
    vec3 q = p;
    q.z += t * 1.5;
    q.xy *= rot(q.z * 0.1);
    float d1 = sdGyroid(q);
    float d2 = sdGyroid(q * 1.5 + vec3(1.2, 3.4, t * 0.5)) / 1.5;
    float d = max(d1, -d2 + 0.08);
    return vec2(d, 0.0);
}

vec3 getNormal(vec3 p) {
    float d = map(p).x;
    vec2 e = vec2(0.005, 0);
    vec3 n = d - vec3(map(p - e.xyy).x, map(p - e.yxy).x, map(p - e.yyx).x);
    return normalize(n);
}

void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / uResolution.y;
    vec2 m = uMouse * 2.0 - 1.0;
    vec3 ro = vec3(0.0, 0.0, -2.0);
    ro.x += m.x * 0.2;
    ro.y += m.y * 0.2;
    vec3 rd = normalize(vec3(uv, 1.0));
    rd.yz *= rot(-m.y * 0.15);
    rd.xz *= rot(m.x * 0.15);
    rd.xy *= rot(sin(uTime * 0.1) * 0.1);

    float d0 = 0.0;
    vec3 p;
    for(int i = 0; i < MAX_STEPS; i++) {
        p = ro + rd * d0;
        float dS = map(p).x;
        d0 += dS * 0.4;
        if(d0 > MAX_DIST || abs(dS) < SURF_DIST) break;
    }

    // --- Palet Warna Baru: #880808 (Dark Blood) dan #F3CFC6 (Soft Blush) ---
    vec3 colorDark = vec3(0.533, 0.031, 0.031); // #880808
    vec3 colorLight = vec3(0.953, 0.812, 0.776); // #F3CFC6

    vec3 col = vec3(0.02, 0.0, 0.0); // Background hitam-merah gelap

    if(d0 < MAX_DIST) {
        vec3 n = getNormal(p);
        vec3 lightDir = normalize(vec3(1.0, 2.0, -2.0));
        float diff = max(dot(n, lightDir), 0.0);
        vec3 viewDir = normalize(ro - p);
        float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);

        // Mix warna berdasarkan posisi Z untuk kedalaman sinematik
        vec3 matColor = mix(colorDark, colorLight, sin(p.z * 1.5 + uTime) * 0.5 + 0.5);
        
        // Intensitas hover sekarang memberikan aksen putih/terang pada struktur
        matColor = mix(matColor, vec3(1.0, 0.95, 0.95), uHoverIntensity * 0.6);

        col = matColor * (diff * 0.5 + 0.1); 
        col += matColor * fresnel * (1.5 + uHoverIntensity);

        vec3 halfVector = normalize(lightDir + viewDir);
        float spec = pow(max(dot(n, halfVector), 0.0), 32.0);
        col += spec * vec3(1.0, 0.8, 0.8) * (0.3 + uHoverIntensity * 0.5);

        col *= exp(-0.25 * d0);
    }

    float vignette = smoothstep(1.5, 0.2, length(uv));
    col *= vignette;
    float grain = fract(sin(dot(uv, vec2(12.9898, 78.233))) * 43758.5453);
    col += (grain - 0.5) * 0.04;

    gl_FragColor = vec4(col, 1.0);
}
`;

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const WebGLEnvironment = ({ isHovering }: { isHovering: boolean }) => {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const { size } = useThree();
  const mouse = useRef(new THREE.Vector2(0.5, 0.5));
  const targetHover = useRef(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX / window.innerWidth;
      mouse.current.y = 1.0 - e.clientY / window.innerHeight;
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useFrame((state) => {
    if (!materialRef.current) return;
    targetHover.current = THREE.MathUtils.lerp(targetHover.current, isHovering ? 1.0 : 0.0, 0.05);
    materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    materialRef.current.uniforms.uMouse.value.lerp(mouse.current, 0.1);
    materialRef.current.uniforms.uHoverIntensity.value = targetHover.current;
  });

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uResolution: { value: new THREE.Vector2(size.width, size.height) },
    uHoverIntensity: { value: 0 },
  }), [size]);

  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// NAV IMAGE HOVER — efek identik dengan SAY HELLO / VIEW PROJECT
// ─────────────────────────────────────────────────────────────────────────────
const NavImageHover = ({
  src,
  visible,
  mousePos,
}: {
  src: string;
  visible: boolean;
  mousePos: { x: number; y: number };
}) => (
  <>
    <style>{`
      @keyframes navImgWobble {
        0%   { transform: translate(-50%,-50%) translateZ(0) scale(1.12) rotate(0deg)     skewY(0deg)   skewX(0deg); }
        33%  { transform: translate(-49%,-52%) translateZ(10px) scale(1.15) rotate(1.5deg)   skewY(1deg)   skewX(-1deg); }
        66%  { transform: translate(-51%,-48%) translateZ(-8px) scale(1.09) rotate(-1.5deg)  skewY(-1deg)  skewX(1.5deg); }
        100% { transform: translate(-50%,-50%) translateZ(0) scale(1.12) rotate(0deg)     skewY(0deg)   skewX(0deg); }
      }

      .nav-img-overlay {
        position: fixed;
        top: 0; left: 0;
        width: 100%; height: 100%;
        pointer-events: none;
        z-index: 9999;
        perspective: 1200px;
      }

      .nav-img-blob {
        position: absolute;
        width: clamp(280px, 26vw, 420px);
        height: clamp(120px, 11vw, 170px);
        transform: translate(-50%, -50%) translateZ(-250px) rotateX(-65deg) rotateY(20deg) skewX(-15deg) scale(0.4);
        opacity: 0;
        filter: blur(20px) brightness(1.6);
        transform-origin: center center;
        background-size: contain;
        background-repeat: no-repeat;
        background-position: center;
        transition:
          opacity   0.4s  cubic-bezier(0.215, 0.610, 0.355, 1.000),
          filter    0.5s  ease,
          transform 0.85s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      }

      .nav-img-blob.visible {
        opacity: 1;
        filter: blur(0px) brightness(1);
        transform: translate(-50%, -50%) translateZ(0) rotateX(0deg) rotateY(0deg) skewX(0deg) scale(1.12);
        animation: navImgWobble 4s ease-in-out infinite alternate;
        animation-delay: 0.85s;
      }

      @media (prefers-reduced-motion: reduce) {
        .nav-img-blob { transition: none !important; animation: none !important; }
      }
    `}</style>

    <div className="nav-img-overlay" aria-hidden="true">
      <div
        className={`nav-img-blob${visible ? " visible" : ""}`}
        style={{
          left: mousePos.x,
          top: mousePos.y,
          backgroundImage: `url('${src}')`,
        }}
      />
    </div>
  </>
);

// ─────────────────────────────────────────────────────────────────────────────
// KINETIC TEXT
// ─────────────────────────────────────────────────────────────────────────────
const KineticText = ({
  title,
  href,
  index,
  imgSrc,
  onHoverStart,
  onHoverEnd,
  onNavigate,
}: {
  title: string;
  href: string;
  index: number;
  imgSrc: string;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  onNavigate: (href: string) => void;
}) => {
  const [hovered, setHovered] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleMouseEnter = () => {
    setHovered(true);
    onHoverStart();
  };

  const handleMouseLeave = () => {
    setHovered(false);
    onHoverEnd();
  };

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  }, []);

  return (
    <>
      <NavImageHover src={imgSrc} visible={hovered} mousePos={mousePos} />

      <motion.div
        initial={{ y: "120%", rotateZ: 5, opacity: 0 }}
        animate={{ y: "0%", rotateZ: 0, opacity: 1 }}
        exit={{ y: "-120%", rotateZ: -5, opacity: 0 }}
        transition={{ duration: 1.2, delay: 0.1 * index, ease: [0.16, 1, 0.3, 1] as const }}
        className="overflow-hidden mb-0 md:mb-1"
      >
        <button
          onClick={() => onNavigate(href)}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onMouseMove={handleMouseMove}
          className="group relative flex items-center justify-between w-full border-b border-white/10 pb-1 md:pb-2 hover:border-white transition-colors duration-700 text-left bg-transparent cursor-pointer"
          style={{ outline: "none" }}
        >
          <div className="relative overflow-hidden w-full">
            <span className="block font-black uppercase tracking-[-0.04em] text-white mix-blend-difference transform transition-transform duration-700 ease-[0.16,1,0.3,1] group-hover:-translate-y-full group-hover:skew-y-3" style={{ fontSize: "clamp(40px, min(11vw, 13svh), 160px)", lineHeight: "0.88" }}>
              {title}
            </span>
            <span className="absolute top-0 left-0 block font-black uppercase tracking-[-0.04em] text-white mix-blend-difference transform transition-transform duration-700 ease-[0.16,1,0.3,1] translate-y-full skew-y-3 group-hover:translate-y-0 group-hover:skew-y-0 italic" style={{ fontSize: "clamp(40px, min(11vw, 13svh), 160px)", lineHeight: "0.88" }}>
              {title}
            </span>
          </div>

          <div className="absolute right-0 top-0 overflow-hidden h-full flex items-center">
            <span className="text-sm md:text-xl font-mono text-white/30 transform transition-all duration-500 group-hover:-translate-y-full opacity-100 group-hover:opacity-0">
              [ 0{index + 1} ]
            </span>
            <span className="absolute right-0 text-sm md:text-xl font-mono text-white transform transition-all duration-500 translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100">
              [ 0{index + 1} ]
            </span>
          </div>
        </button>
      </motion.div>
    </>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// PRECISION CLOSE
// ─────────────────────────────────────────────────────────────────────────────
const PrecisionClose = ({ onClose }: { onClose: () => void }) => (
  <button
    onClick={onClose}
    className="group relative w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center overflow-hidden mix-blend-difference"
  >
    <div className="absolute inset-0 border-[1.5px] border-white/30 rounded-full scale-100 group-hover:scale-90 transition-transform duration-700 ease-[0.16,1,0.3,1]" />
    <div className="absolute inset-0 border-[1px] border-dashed border-white/50 rounded-full scale-110 group-hover:scale-100 rotate-0 group-hover:rotate-180 transition-all duration-1000 ease-in-out opacity-0 group-hover:opacity-100" />
    <div className="relative w-full h-full flex items-center justify-center transform group-hover:rotate-90 transition-transform duration-700 ease-[0.16,1,0.3,1]">
      <div className="absolute w-8 h-[1.5px] bg-white rotate-45 transform group-hover:scale-x-125 transition-transform duration-500" />
      <div className="absolute w-8 h-[1.5px] bg-white -rotate-45 transform group-hover:scale-x-125 transition-transform duration-500" />
    </div>
  </button>
);

// StairsReveal was moved to TransitionContext.tsx

// ─────────────────────────────────────────────────────────────────────────────
// NAV DATA
// ─────────────────────────────────────────────────────────────────────────────
const navLinks = [
  { title: "About", href: "/about", imgSrc: "/img/button/about.png" },
  { title: "Works", href: "/work", imgSrc: "/img/button/works.png" },
  { title: "Services", href: "/services", imgSrc: "/img/button/services.png" },
  { title: "Jurnals", href: "/jurnals", imgSrc: "/img/button/jurnal.png" },
  { title: "Contact", href: "/contact", imgSrc: "/img/button/contact.png" },
];

const socialLinks = [
  { label: "Behance", href: "https://www.behance.net/muchamafahrudi" },
  { label: "Tiktok", href: "https://www.tiktok.com/@mumuchyst?_r=1&_t=ZS-97RCMGwB457" },
  { label: "Instagram", href: "https://www.instagram.com/muchdzf?igsh=MWZjN2wxMXVvenluMw==" },
  { label: "Dribbble", href: "https://dribbble.com/belajar-dzaki" },
];

// ─────────────────────────────────────────────────────────────────────────────
// MAIN MENU
// ─────────────────────────────────────────────────────────────────────────────
export default function Menu({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { navigate } = useTransitionContext();
  const [isHoveringLink, setIsHoveringLink] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      return () => {
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
        // window.scrollTo(0, scrollY) dihapus agar tidak memaksakan scroll ke posisi lama saat navigasi
      };
    }
  }, [isOpen]);

  useEffect(() => {
    // Memastikan scroll benar-benar di-reset ke atas setiap kali rute (pathname) berubah
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);

  const handleNavigate = useCallback((href: string) => {
    if (pathname === href) {
      onClose(); // Jika klik halaman yang sama, cukup tutup menu
      return;
    }
    navigate(href, () => {
      onClose(); // Tutup menu di background saat layar tertutup tirai
    });
  }, [pathname, onClose, navigate]);

  return (
    <>
      <AnimatePresence mode="wait">
        {isOpen && (
          <motion.div
            initial={{ clipPath: "circle(0% at 50% -20%)" }}
            animate={{ clipPath: "circle(150% at 50% 50%)" }}
            exit={{ clipPath: "circle(0% at 50% 120%)", transition: { duration: 1.2, ease: [0.76, 0, 0.24, 1] as const } }}
            transition={{ duration: 1.5, ease: [0.76, 0, 0.24, 1] as const }}
            className="fixed inset-0 z-[100] bg-black text-white selection:bg-white selection:text-black overflow-hidden"
            style={{ height: '100svh' }}
          >
            {/* WebGL Layer */}
            <div className="absolute inset-0 z-0 w-full" style={{ height: '100svh' }}>
              <Canvas orthographic camera={{ position: [0, 0, 1], left: -1, right: 1, top: 1, bottom: -1 }}>
                <WebGLEnvironment isHovering={isHoveringLink} />
              </Canvas>
            </div>

            {/* UI Layer */}
            <div className="relative z-10 flex flex-col w-full pl-0 pr-6 pt-5 pb-5 md:pr-16 md:pt-8 md:pb-6 pointer-events-none overflow-hidden" style={{ height: '100svh', display: 'grid', gridTemplateRows: 'auto 1fr auto' }}>

              {/* Top Bar */}
              <div className="flex justify-between items-center pointer-events-auto w-full px-6 md:px-16">
                <div className="overflow-hidden">
                  <motion.span
                    initial={{ y: "100%" }} animate={{ y: "0%" }}
                    transition={{ delay: 0.5, duration: 0.8 }}
                    className="block text-xs md:text-sm font-mono uppercase tracking-[0.3em] text-white/60 mix-blend-difference"
                  >
                    System V.01 // Navigation
                  </motion.span>
                </div>
                <PrecisionClose onClose={onClose} />
              </div>

              {/* Nav */}
              <nav className="flex flex-col w-full pointer-events-auto justify-center" style={{ minHeight: 0, overflow: 'hidden' }}>
                {navLinks.map((link, index) => (
                  <KineticText
                    key={index}
                    index={index}
                    title={link.title}
                    href={link.href}
                    imgSrc={link.imgSrc}
                    onHoverStart={() => setIsHoveringLink(true)}
                    onHoverEnd={() => setIsHoveringLink(false)}
                    onNavigate={handleNavigate}
                  />
                ))}
              </nav>

              {/* Footer */}
              <div className="flex flex-col md:flex-row justify-between items-end w-full pointer-events-auto border-t border-white/20 pt-3 mt-2 px-6 md:px-16">
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ delay: 1, duration: 1 }}
                  className="text-[10px] md:text-xs font-mono text-white/40 uppercase tracking-widest max-w-sm mb-6 md:mb-0 mix-blend-difference"
                >
                  Aesthetic Index<br />
                  Engineered for High-Performance Rendering.<br />
                  © {new Date().getFullYear()}
                </motion.div>

                <ul className="flex flex-wrap gap-8 md:gap-12">
                  {socialLinks.map((social, index) => (
                    <motion.li
                      key={index}
                      initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 1 + index * 0.1, duration: 0.8, ease: "easeOut" }}
                    >
                      <Link
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative text-xs md:text-sm font-mono uppercase tracking-[0.2em] text-white mix-blend-difference overflow-hidden block"
                      >
                        <span className="block transition-transform duration-500 group-hover:-translate-y-full">{social.label}</span>
                        <span className="absolute top-0 left-0 block transition-transform duration-500 translate-y-full group-hover:translate-y-0 italic">{social.label}</span>
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}