"use client";

import { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import { useTransitionContext } from "@/app/components/frontweb/TransitionContext";

export default function Nav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [navTheme, setNavTheme] = useState<"dark" | "light">("dark");
  const [showGuide, setShowGuide] = useState(false);
  const [guideVisible, setGuideVisible] = useState(false);

  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { navigate } = useTransitionContext();

  // SIKLUS: Muncul 3 detik, Hilang 7 detik (Total 10 detik)
  useEffect(() => {
    if (showGuide) {
      setGuideVisible(true);

      let hideTimeout = setTimeout(() => {
        setGuideVisible(false);
      }, 3000);

      const interval = setInterval(() => {
        setGuideVisible(true);
        
        hideTimeout = setTimeout(() => {
          setGuideVisible(false);
        }, 3000);
      }, 10000);

      return () => {
        clearInterval(interval);
        clearTimeout(hideTimeout);
        setGuideVisible(false);
      };
    } else {
      setGuideVisible(false);
    }
  }, [showGuide]);

  // CORE LOGIC: WebGL Shader dengan Koordinat UV yang Sudah Diperbaiki (Tidak Terbalik)
  useEffect(() => {
    if (!guideVisible || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false });
    if (!gl) return;

    let animationFrameId: number;

    const img = new Image();
    img.src = "/img/button/check.png";
    
    const initWebGL = () => {
      // Set resolusi internal canvas sesuai dimensi asli gambar agar tajam
      canvas.width = img.naturalWidth || 520;
      canvas.height = img.naturalHeight || 240;

      // Mengaktifkan Alpha Blending untuk transparansi PNG
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.viewport(0, 0, canvas.width, canvas.height);

      // Vertex Shader
      const vsSource = `
        attribute vec2 a_position;
        attribute vec2 a_texCoord;
        varying vec2 v_texCoord;
        void main() {
          gl_Position = vec4(a_position, 0.0, 1.0);
          v_texCoord = a_texCoord;
        }
      `;

      // Fragment Shader: Efek Gelombang Riak Air Halus
      const fsSource = `
        precision mediump float;
        varying vec2 v_texCoord;
        uniform sampler2D u_image;
        uniform float u_time;
        void main() {
          vec2 uv = v_texCoord;
          // Efek distorsi wave kosmetik super smooth
          uv.x += sin(uv.y * 10.0 + u_time * 2.0) * 0.006;
          uv.y += cos(uv.x * 10.0 + u_time * 2.0) * 0.006;
          
          gl_FragColor = texture2D(u_image, uv);
        }
      `;

      const createShader = (gl: WebGLRenderingContext, type: number, source: string) => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        return shader;
      };

      const vs = createShader(gl, gl.VERTEX_SHADER, vsSource);
      const fs = createShader(gl, gl.FRAGMENT_SHADER, fsSource);
      const program = gl.createProgram();
      if (!program || !vs || !fs) return;

      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.useProgram(program);

      // 1. Setup Koordinat Posisi Geometri (Quad/Kotak)
      const positionBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
        -1, -1,  // Bottom-Left
         1, -1,  // Bottom-Right
        -1,  1,  // Top-Left
        -1,  1,  // Top-Left
         1, -1,  // Bottom-Right
         1,  1,  // Top-Right
      ]), gl.STATIC_DRAW);

      const positionLocation = gl.getAttribLocation(program, "a_position");
      gl.enableVertexAttribArray(positionLocation);
      gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

      // 2. FIX SINKRONISASI: Koordinat UV Mapping disamakan urutannya agar tidak terbalik
      const texCoordBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, texCoordBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
        0, 0,  // Bottom-Left
        1, 0,  // Bottom-Right
        0, 1,  // Top-Left
        0, 1,  // Top-Left
        1, 0,  // Bottom-Right
        1, 1,  // Top-Right
      ]), gl.STATIC_DRAW);

      const texCoordLocation = gl.getAttribLocation(program, "a_texCoord");
      gl.enableVertexAttribArray(texCoordLocation);
      gl.vertexAttribPointer(texCoordLocation, 2, gl.FLOAT, false, 0, 0);

      // Bind Tekstur Gambar & Aktifkan Flip Y Pembalik Tekstur Resmi WebGL
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);

      const timeLocation = gl.getUniformLocation(program, "u_time");
      const startTime = performance.now();

      const render = () => {
        const currentTime = (performance.now() - startTime) / 1000;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        
        gl.uniform1f(timeLocation, currentTime);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        
        animationFrameId = requestAnimationFrame(render);
      };

      render();
    };

    if (img.complete) {
      initWebGL();
    } else {
      img.onload = initWebGL;
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [guideVisible]);

  useEffect(() => {
    if (pathname === "/" && !menuOpen) {
      setShowGuide(true);
    } else {
      setShowGuide(false);
    }
  }, [pathname, menuOpen]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const checkThemeOnScroll = () => {
      const sections = document.querySelectorAll('[data-nav-theme]');
      if (sections.length === 0) return;

      let activeTheme: string | null = null;
      const checkY = 50;

      for (let i = 0; i < sections.length; i++) {
        const rect = sections[i].getBoundingClientRect();
        if (rect.top <= checkY && rect.bottom > checkY) {
          activeTheme = sections[i].getAttribute('data-nav-theme');
          break;
        }
      }

      if (activeTheme && document.documentElement.dataset.navTheme !== activeTheme) {
        document.documentElement.dataset.navTheme = activeTheme;
        window.dispatchEvent(new Event("nav-theme-change"));
      }
    };

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          checkThemeOnScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    checkThemeOnScroll();
    window.addEventListener("scroll", onScroll);
    
    const mo = new MutationObserver(() => checkThemeOnScroll());
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      mo.disconnect();
    };
  }, []);

  useEffect(() => {
    const handleMenuState = (e: Event) => {
      const { isOpen } = (e as CustomEvent).detail;
      setMenuOpen(isOpen);
    };
    window.addEventListener("menu-state-change", handleMenuState);
    return () => window.removeEventListener("menu-state-change", handleMenuState);
  }, []);

  useEffect(() => {
    const update = () => {
      const el = document.getElementById("localTime");
      if (!el) return;
      const now = new Date();
      const wib = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
      const m = wib.getMinutes().toString().padStart(2, "0");
      const ampm = wib.getHours() >= 12 ? "PM" : "AM";
      const h12 = wib.getHours() % 12 || 12;
      el.textContent = `${h12}:${m} ${ampm} (GMT+7)`;
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const readTheme = () => {
      const theme = document.documentElement.dataset.navTheme;
      setNavTheme(theme === "light" ? "light" : "dark");
    };
    readTheme();
    window.addEventListener("nav-theme-change", readTheme);
    return () => window.removeEventListener("nav-theme-change", readTheme);
  }, []);

  return (
    <>
      <nav className={`nav ${navTheme === "light" ? "nav--light" : ""}`} style={{ opacity: menuOpen ? 0 : 1, pointerEvents: menuOpen ? 'none' : 'auto', transition: 'opacity 0.4s ease, background-color 0.3s ease' }}>
        {/* LEFT: Logo */}
        <a 
          href="/" 
          className="nav-logo" 
          aria-label="Monolog home"
          onClick={(e) => {
            e.preventDefault();
            navigate("/");
          }}
        >
          <span className="nav-logo-name">
            Muchamad Dzaki<span className="nav-logo-asterisk">*</span>
          </span>
          <span className="nav-logo-sub">Creative Digital</span>
        </a>

        {/* RIGHT */}
        <div className="nav-right">
          <div className="nav-info-col">
            <span className="nav-info-label">AVAILABILITY</span>
            <span className="nav-info-value">AVAILABLE NOW</span>
          </div>
          <div className="nav-divider" aria-hidden="true" />
          <div className="nav-info-col">
            <span className="nav-info-label">LOCAL TIME</span>
            <span className="nav-info-value" id="localTime">--:-- (GMT+7)</span>
          </div>
          
          <div className="nav-hamburger-wrapper">
            <button
              className="nav-hamburger"
              aria-label="Open menu"
              onClick={() => {
                window.dispatchEvent(new Event("open-menu"));
                setShowGuide(false);
              }}
            >
              <span />
              <span />
            </button>

            {/* Elemen Guide Onboarding */}
            {showGuide && (
              <div 
                className={`nav-menu-guide ${guideVisible ? "show" : "hide"}`}
                onClick={() => window.dispatchEvent(new Event("open-menu"))}
              >
                {/* Wrapper Statis (Tidak Melayang / No Floating) */}
                <div className="nav-guide-static-wrapper">
                  
                  {/* PANAH SVG: Diarahkan presisi ke hamburger button */}
                  <svg className="nav-guide-arrow" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path 
                      d="M25 85 C 40 60, 60 35, 80 15" 
                      stroke="currentColor" 
                      strokeWidth="4" 
                      strokeLinecap="round" 
                    />
                    <path 
                      d="M55 15 L 80 15 L 80 40" 
                      stroke="currentColor" 
                      strokeWidth="4" 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                    />
                  </svg>

                  {/* CANVAS WEBGL: Gambar Tajam, Tidak Terbalik & Sedikit Transparan */}
                  <canvas 
                    ref={canvasRef} 
                    className="nav-guide-canvas" 
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>

      <style>{`
        .nav {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 22px 32px;
          font-family: var(--font-family-sans);
          --nav-text: #f0ede8;
          --nav-muted: rgba(240, 237, 232, 0.5);
          --nav-label: rgba(240, 237, 232, 0.45);
          --nav-divider: rgba(240, 237, 232, 0.15);
          --nav-accent: #e03030;
          transition: var(--nav-text) 0.3s ease;
        }

        .nav--light {
          --nav-text: #0a0a0a;
          --nav-muted: rgba(10, 10, 10, 0.5);
          --nav-label: rgba(10, 10, 10, 0.45);
          --nav-divider: rgba(10, 10, 10, 0.15);
          --nav-accent: #c41e1e;
        }

        .nav-logo {
          display: flex;
          flex-direction: column;
          gap: 3px;
          text-decoration: none;
        }
        .nav-logo-name {
          font-size: 13px;
          font-weight: 800;
          letter-spacing: 0.08em;
          color: var(--nav-text);
          line-height: 1;
          text-transform: uppercase;
          transition: color 0.3s ease;
        }
        .nav-logo-asterisk {
          color: var(--nav-accent);
          transition: color 0.3s ease;
        }
        .nav-logo-sub {
          font-size: 9px;
          font-weight: 400;
          letter-spacing: 0.18em;
          color: var(--nav-muted);
          text-transform: uppercase;
          line-height: 1;
          transition: color 0.3s ease;
        }

        .nav-right {
          display: flex;
          align-items: center;
          gap: 28px;
        }

        .nav-info-col {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 4px;
        }
        .nav-info-label {
          font-size: 9px;
          font-weight: 400;
          letter-spacing: 0.18em;
          color: var(--nav-label);
          text-transform: uppercase;
          line-height: 1;
          transition: color 0.3s ease;
        }
        .nav-info-value {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: var(--nav-text);
          text-transform: uppercase;
          line-height: 1;
          transition: color 0.3s ease;
        }

        .nav-divider {
          width: 1px;
          height: 28px;
          background: var(--nav-divider);
          transition: background 0.3s ease;
        }

        .nav-hamburger-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .nav-hamburger {
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 6px;
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px;
          margin-left: 4px;
        }
        .nav-hamburger span {
          display: block;
          width: 24px;
          height: 1.5px;
          background: var(--nav-text);
          transition: background 0.3s ease;
        }

        /* ANIMASI TRANSISI MASUK/KELUAR POP-UP GUIDE */
        .nav-menu-guide {
          position: absolute;
          top: 100%;
          right: 32px; 
          margin-top: 12px;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          cursor: pointer;
          z-index: 1010;
          
          /* State Sembunyi */
          opacity: 0;
          visibility: hidden;
          filter: blur(4px) drop-shadow(0px 4px 10px rgba(0,0,0,0));
          transform: translateY(10px) scale(0.96);
          
          transition: opacity 0.35s cubic-bezier(0.25, 1, 0.5, 1),
                      transform 0.35s cubic-bezier(0.25, 1, 0.5, 1),
                      filter 0.35s ease,
                      visibility 0.35s;
        }

        /* State Muncul Semakin Cantik (Aktif Tepat 3 Detik) */
        .nav-menu-guide.show {
          opacity: 1;
          visibility: visible;
          filter: blur(0px) drop-shadow(0px 12px 24px rgba(0, 0, 0, 0.18));
          transform: translateY(0) scale(1);
          
          transition: opacity 0.45s cubic-bezier(0.34, 1.3, 0.64, 1),
                      transform 0.45s cubic-bezier(0.34, 1.3, 0.64, 1),
                      filter 0.3s ease;
        }

        .nav-guide-static-wrapper {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }

        /* STYLING KANVAS WEBGL GAMBAR (Ukuran Asli Tetap & Sedikit Transparan) */
        .nav-guide-canvas {
          display: block;
          width: 260px;
          max-width: 80vw;
          height: auto;
          opacity: 0.83; /* Sedikit Transparan */
        }

        /* STYLING SVG PANAH */
        .nav-guide-arrow {
          width: 65px;
          height: 65px;
          color: var(--nav-text);
          margin-right: -12px;
          margin-bottom: 2px;
          transition: color 0.3s ease;
        }

        /* ANIMASI LINE-DRAWING PANAH SAAT MUNCUL */
        .nav-menu-guide.show .nav-guide-arrow path {
          stroke-dasharray: 120;
          stroke-dashoffset: 120;
          animation: navGuideDrawArrow 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.15s forwards;
        }

        @keyframes navGuideDrawArrow {
          to { stroke-dashoffset: 0; }
        }

        @media (max-width: 768px) {
          .nav { padding: 14px 18px; }
          .nav-menu-guide { right: 16px; margin-top: 5px; }
          .nav-guide-arrow { width: 52px; height: 52px; margin-right: -8px; }
          .nav-guide-canvas { max-width: 70vw; }
        }
      `}</style>
    </>
  );
}