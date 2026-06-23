"use client";

import React, { createContext, useContext, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

interface TransitionContextType {
  navigate: (href: string, onCoveredCb?: () => void) => void;
}

const TransitionContext = createContext<TransitionContextType>({ navigate: () => {} });

export const useTransitionContext = () => useContext(TransitionContext);

const StairsReveal = ({
  active,
  onCovered,
  onComplete,
}: {
  active: boolean;
  onCovered: () => void;
  onComplete: () => void;
}) => {
  const columns = 5;
  const anim = {
    initial: { top: "-100%" },
    enter: (i: number) => ({
      top: "0%",
      transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] as const, delay: 0.05 * i },
    }),
    exit: (i: number) => ({
      top: "100%",
      transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] as const, delay: 0.05 * i },
    }),
  };

  return (
    <div className="fixed inset-0 z-[99999] pointer-events-none flex">
      <AnimatePresence mode="wait">
        {active &&
          [...Array(columns)].map((_, i) => (
            <motion.div
              key={i}
              custom={columns - i - 1} // Stagger dari kanan ke kiri
              variants={anim}
              initial="initial"
              animate="enter"
              exit="exit"
              onAnimationComplete={(definition) => {
                if (i === 0 && definition === "enter") {
                  onCovered();
                }
                if (i === 0 && definition === "exit") {
                  onComplete();
                }
              }}
              className="h-full w-full bg-[#0e100f] relative"
            />
          ))}
      </AnimatePresence>
    </div>
  );
};

export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [curtainActive, setCurtainActive] = useState(false);
  const pendingData = useRef<{ href: string; cb?: () => void } | null>(null);

  const navigate = useCallback((href: string, onCoveredCb?: () => void) => {
    if (window.location.pathname === href) return;
    pendingData.current = { href, cb: onCoveredCb };
    setCurtainActive(true);
  }, []);

  const handleCovered = useCallback(() => {
    if (pendingData.current) {
      if (pendingData.current.cb) {
        pendingData.current.cb();
      }
      router.push(pendingData.current.href);
      setTimeout(() => {
        setCurtainActive(false);
        pendingData.current = null;
      }, 400);
    }
  }, [router]);

  const handleComplete = useCallback(() => {}, []);

  return (
    <TransitionContext.Provider value={{ navigate }}>
      <StairsReveal active={curtainActive} onCovered={handleCovered} onComplete={handleComplete} />
      {children}
    </TransitionContext.Provider>
  );
}
