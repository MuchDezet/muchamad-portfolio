"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Grainient from "./Grainient";

export default function Notif() {
    const [isMobile, setIsMobile] = useState(false);
    const [copied, setCopied] = useState(false);

    // 1. DETECTION SYSTEM
    useEffect(() => {
        const checkDevice = () => {
            // Deteksi berdasarkan ukuran layar standar desktop vs mobile/tablet
            setIsMobile(window.innerWidth < 1024);
        };

        checkDevice();
        window.addEventListener("resize", checkDevice);
        return () => window.removeEventListener("resize", checkDevice);
    }, []);

    // 2. ACTIONS
    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        } catch (err) {
            console.error("Gagal menyalin link: ", err);
        }
    };

    const handleClose = () => {
        // Mencoba menutup window, jika tidak bisa (karena kebijakan keamanan browser), dialihkan ke halaman kosong / keluar.
        if (window.history.length > 1) {
            window.history.back();
        } else {
            window.location.href = "https://www.google.com";
        }
    };

    return (
        <AnimatePresence>
            {isMobile && (
                <motion.div
                    className="fullscreen-blocker"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] as const }}
                >
                    {/* Background WebGL Shader Canvas */}
                    <div className="webgl-canvas" aria-hidden="true">
                        <Grainient
                          color2="#0e100f"
                          color1="#880808"
                          color3="#F3CFC6"
                          colorBalance={0.32}
                          timeSpeed={0.2}
                          grainAmount={0}
                        />
                    </div>

                    {/* SVG Overlays - Elegant Matrix Grid & Grain */}
                    <div className="grain-overlay" aria-hidden="true" />
                    <div className="grid-overlay" aria-hidden="true" />

                    {/* Editorial Content UI Layout */}
                    <div className="blocker-content">
                        {/* Header Metadata */}
                        <motion.div
                            className="meta-header"
                            initial={{ y: -20, opacity: 0 }}
                            animate={{ y: 0, opacity: 0.4 }}
                            transition={{ delay: 0.3, duration: 1 }}
                        >
                            <span>[ EXPERIMENT SYSTEM LOCK ]</span>
                            <span>EST. 2026</span>
                        </motion.div>

                        {/* Core Notification Message */}
                        <div className="main-message">
                            <motion.h1
                                initial={{ y: 30, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ duration: 1.2, ease: [0.76, 0, 0.24, 1] as const, delay: 0.4 }}
                            >
                                DESKTOP REQUIRED
                            </motion.h1>

                            <motion.p
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 0.8 }}
                                transition={{ duration: 1.2, ease: [0.76, 0, 0.24, 1] as const, delay: 0.5 }}
                            >
                                This digital ecosystem utilizes advanced WebGL processing, architectural viewport layouts, and spatial interactive nodes designed strictly for immersive desktop environments.
                            </motion.p>
                        </div>

                        {/* Premium Action Buttons */}
                        <motion.div
                            className="action-container"
                            initial={{ y: 30, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1] as const, delay: 0.6 }}
                        >
                            <button
                                className={`btn-premium btn-copy ${copied ? "copied" : ""}`}
                                onClick={handleCopy}
                            >
                                <span className="btn-txt">{copied ? "COPIED ACCESS LINK" : "COPY ACCESS LINK"}</span>
                                <span className="btn-blur-bg" />
                            </button>

                            <button className="btn-premium btn-close" onClick={handleClose}>
                                <span className="btn-txt">TERMINATE SESSION</span>
                            </button>
                        </motion.div>

                        {/* Footer Specifications */}
                        <motion.div
                            className="meta-footer"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.3 }}
                            transition={{ delay: 0.8, duration: 1 }}
                        >
                            <p>MINIMUM BOUNDS: 1024PX WIDTH</p>
                            <p>© Muchamad STUDIO — ALL RIGHTS RESERVED</p>
                        </motion.div>
                    </div>

                    <style>{`
            .fullscreen-blocker {
              position: fixed;
              inset: 0;
              z-index: 99999;
              background: #0e100f;
              width: 100vw;
              height: 100svh;
              overflow: hidden;
              display: flex;
              flex-direction: column;
              justify-content: center;
              align-items: center;
              font-family: var(--font-family-sans);
              color: #f0ede8;
            }

            .webgl-canvas {
              position: absolute;
              inset: 0;
              width: 100%;
              height: 100%;
              z-index: 1;
              pointer-events: auto;
            }

            .grain-overlay {
              position: absolute;
              inset: 0;
              z-index: 2;
              pointer-events: none;
              opacity: 0.25;
              background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23g)'/%3E%3C/svg%3E");
              mix-blend-mode: screen;
            }

            .grid-overlay {
              position: absolute;
              inset: 0;
              z-index: 2;
              pointer-events: none;
              opacity: 0.03;
              background-image: linear-gradient(to right, #f0ede8 1px, transparent 1px),
                                linear-gradient(to bottom, #f0ede8 1px, transparent 1px);
              background-size: 40px 40px;
            }

            .blocker-content {
              position: relative;
              z-index: 10;
              width: 100%;
              height: 100%;
              box-sizing: border-box;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              padding: 40px 24px;
              text-align: center;
              align-items: center;
              pointer-events: none;
            }

            .meta-header {
              width: 100%;
              display: flex;
              justify-content: space-between;
              font-size: 10px;
              letter-spacing: 0.2em;
              font-family: var(--font-family-mono);
            }

            .main-message {
              display: flex;
              flex-direction: column;
              align-items: center;
              max-width: 340px;
              margin-top: auto;
              margin-bottom: auto;
            }

            .main-message h1 {
              font-size: clamp(24px, 7vw, 32px);
              font-weight: 500;
              letter-spacing: 0.05em;
              margin-bottom: 16px;
              color: #f0ede8;
              text-shadow: 0 4px 20px rgba(0,0,0,0.5);
            }

            .main-message p {
              font-size: 13px;
              line-height: 1.65;
              color: rgba(240, 237, 232, 0.7);
            }

            .action-container {
              width: 100%;
              max-width: 300px;
              display: flex;
              flex-direction: column;
              gap: 12px;
              margin-bottom: 30px;
              pointer-events: auto;
            }

            .btn-premium {
              position: relative;
              width: 100%;
              padding: 16px;
              font-size: 11px;
              font-weight: 500;
              letter-spacing: 0.15em;
              text-transform: uppercase;
              border: 0.8px solid rgba(240, 237, 232, 0.25);
              background: rgba(14, 16, 15, 0.6);
              color: #f0ede8;
              cursor: pointer;
              overflow: hidden;
              transition: all 0.4s cubic-bezier(0.25, 1, 0.5, 1);
              backdrop-filter: blur(8px);
            }

            .btn-copy {
              border: 0.8px solid rgba(240, 237, 232, 0.8);
              background: #f0ede8;
              color: #0e100f;
            }

            .btn-copy.copied {
              background: #880808;
              border-color: #880808;
              color: #f0ede8;
            }

            .btn-premium:active {
              transform: scale(0.97);
            }

            .meta-footer {
              width: 100%;
              display: flex;
              flex-direction: column;
              gap: 6px;
              font-size: 9px;
              letter-spacing: 0.1em;
              font-family: var(--font-family-mono);
            }
          `}</style>
                </motion.div>
            )}
        </AnimatePresence>
    );
}