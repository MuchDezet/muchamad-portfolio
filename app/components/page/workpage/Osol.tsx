"use client";

import { useRef } from "react";
import Link from "next/link";
import { useTransitionContext } from "@/app/components/frontweb/TransitionContext";
import { motion, useScroll, useTransform } from "framer-motion";

// Konfigurasi Animasi Halus (Smooth easing khas Awwwards)
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const },
  },
};

const projectMeta = [
  { label: "Client", value: "Osol" },
  { label: "Year", value: "2023" },
  { label: "Industry", value: "Clean Energy / Hardware" },
  { label: "Role", value: "Web Design & Development" },
];

const credits = [
  { role: "Chief Developer", name: "Gabriel Schemoul [Studio Namma]" },
  { role: "Creative Developer", name: "Carla Thomas [Studio Namma]" },
  { role: "UI/UX Design", name: "Studio Namma" },
  { role: "3D Art Direction", name: "Osol Creative Team" },
];

const scope = ["UI/UX Design", "Webflow Development", "3D Web Integration", "Custom Interactions"];

export default function OsolCaseStudy() {
  const { navigate } = useTransitionContext();
  const containerRef = useRef(null);

  // Setup untuk efek Parallax pada elemen video/image pendek
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const yParallaxFast = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);
  const yParallaxSlow = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);

  return (
    <main
      ref={containerRef}
      className="bg-[#050505] text-[#f5f5f5] min-h-screen font-sans selection:bg-white selection:text-black overflow-hidden"
    >
      {/* --- 1. HERO SECTION --- */}
      <section className="relative h-screen flex flex-col justify-end px-6 md:px-12 lg:px-24 pb-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end w-full mb-8 z-10 gap-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="text-xs uppercase tracking-[0.2em] text-zinc-400"
          >
            [ Scroll ]
          </motion.div>

          <motion.div initial="hidden" animate="visible" variants={fadeUp} className="md:text-right">
            <p className="text-xl md:text-3xl font-light tracking-tight">The intelligent power solution</p>
            <p className="text-xl md:text-3xl font-light tracking-tight">for modern workspaces</p>
            <p className="text-xs uppercase tracking-[0.2em] mt-4 text-zinc-500">2023</p>
          </motion.div>
        </div>

        {/* Tipografi Raksasa — dijaga proporsional di tiap breakpoint */}
        <motion.h1
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] as const }}
          className="text-[20vw] sm:text-[18vw] md:text-[15vw] lg:text-[12vw] leading-[0.8] font-bold tracking-tighter uppercase"
        >
          Osol
        </motion.h1>
      </section>

      {/* --- 2. PROJECT INFOS --- */}
      <section className="px-6 md:px-12 lg:px-24 py-24 md:py-40 grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8 border-t border-white/10">
        <div className="md:col-span-3">
          <h2 className="text-xs uppercase tracking-[0.2em] text-zinc-500 sticky top-24">Project infos</h2>
        </div>

        <div className="md:col-span-9 flex flex-col items-start">
          <motion.p
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeUp}
            className="text-2xl md:text-4xl lg:text-5xl font-medium leading-[1.2] tracking-tight mb-8 text-zinc-200"
          >
            Osol provides smart, deployable power banks for dynamic workspaces, freeing employees from static desks and cords. Their solution blends innovative hardware with a seamless digital management platform.
          </motion.p>

          <motion.p
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="text-base md:text-lg text-zinc-500 leading-relaxed max-w-xl mb-16"
          >
            Studio Namma collaborated with Osol to build a digital presence that reflects their cutting-edge hardware. Through immersive 3D web elements and a clean, tech-forward interface, we created a website that highlights the product's premium feel and ease of use.
          </motion.p>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="grid grid-cols-2 md:grid-cols-4 gap-y-10 gap-x-8 w-full pt-10 border-t border-white/10"
          >
            {projectMeta.map((item) => (
              <div key={item.label} className="flex flex-col gap-2">
                <span className="text-xs uppercase tracking-[0.2em] text-zinc-500">{item.label}</span>
                <span className="text-base md:text-lg font-light text-zinc-200">{item.value}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* --- 3. TESTIMONIAL --- */}
      <section className="relative px-6 md:px-12 lg:px-24 py-32 md:py-44 flex justify-center text-center border-t border-white/10">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="relative max-w-5xl">
          <span
            aria-hidden="true"
            className="absolute -top-10 md:-top-16 left-1/2 -translate-x-1/2 text-[8rem] md:text-[12rem] leading-none font-serif text-white/[0.05] select-none pointer-events-none"
          >
            "
          </span>
          <h3 className="relative text-3xl md:text-5xl lg:text-6xl font-medium leading-[1.1] tracking-tight mb-12 text-zinc-100">
            "The new website perfectly communicates the innovation behind our hardware. Studio Namma's expertise in web motion and 3D integration elevated our digital brand to match our physical product."
          </h3>
          <p className="text-zinc-500 uppercase tracking-[0.2em] text-xs">Maxime Cousin — Co-Founder & CEO</p>
        </motion.div>
      </section>

      {/* --- 4. SHOWCASE --- */}
      <section className="px-6 md:px-12 lg:px-24 py-24 md:py-40 border-t border-white/10">
        <div className="flex items-end justify-between mb-16">
          <h2 className="text-xs uppercase tracking-[0.2em] text-zinc-500">Showcase</h2>
          <span className="text-xs uppercase tracking-[0.2em] text-zinc-600">[ 05 Views ]</span>
        </div>

        <div className="grid grid-cols-12 gap-x-6 md:gap-x-10 gap-y-16 md:gap-y-24">
          {/* 01 — Video besar */}
          <div className="col-span-12 md:col-span-7">
            <div className="w-full h-[48vh] md:h-[74vh] overflow-hidden bg-white/5">
              <motion.video
                style={{ y: yParallaxSlow }}
                className="w-full h-[120%] object-cover opacity-90 scale-105"
                src="/videos/osol/osol.mp4"
                poster="https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=2070&auto=format&fit=crop"
                autoPlay
                muted
                loop
                playsInline
                aria-label="Osol hardware 3D showcase"
              />
            </div>
            <div className="flex items-center justify-between mt-4 px-1">
              <span className="text-xs uppercase tracking-[0.2em] text-zinc-500">01 — 3D Product Showcase</span>
              <span className="text-xs uppercase tracking-[0.2em] text-zinc-600">Video</span>
            </div>
          </div>

          {/* 02 — Video sedang */}
          <div className="col-span-12 md:col-span-5">
            <div className="w-full h-[30vh] md:h-[44vh] overflow-hidden bg-white/5">
              <motion.video
                style={{ y: yParallaxFast }}
                src="/videos/osol/osol2.mp4"
                className="w-full h-[120%] object-cover opacity-90"
                autoPlay
                muted
                loop
                playsInline
                aria-label="Osol interface interaction"
              />
            </div>
            <div className="flex items-center justify-between mt-4 px-1">
              <span className="text-xs uppercase tracking-[0.2em] text-zinc-500">02 — Platform Features</span>
              <span className="text-xs uppercase tracking-[0.2em] text-zinc-600">Video</span>
            </div>
          </div>

          {/* 03 — Video kecil 9:16 */}
          <div className="col-span-12 md:col-span-4 md:self-end">
            <div className="w-full aspect-[9/16] max-h-[90vh] overflow-hidden ">
              <motion.video
                style={{ y: yParallaxFast }}
                src="/videos/osol/osol3.mp4"
                className="w-full h-full object-cover opacity-90"
                autoPlay
                muted
                loop
                playsInline
                aria-label="Osol mobile layout"
              />
            </div>
            <div className="flex items-center justify-between mt-4 px-1">
              <span className="text-xs uppercase tracking-[0.2em] text-zinc-500">03 — Mobile Responsiveness</span>
              <span className="text-xs uppercase tracking-[0.2em] text-zinc-600">Video</span>
            </div>
          </div>

          {/* 04 — Image kanan bawah */}
          <div className="col-span-12 md:col-span-8">
            <div className="w-full h-[42vh] md:h-[64vh] overflow-hidden bg-white/5">
              <motion.img
                style={{ y: yParallaxSlow }}
                src="/img/portfolio/osol/osol1.png"
                alt="Osol workspace integration"
                className="w-full h-[120%] object-cover opacity-90"
              />
            </div>
            <div className="flex items-center justify-between mt-4 px-1">
              <span className="text-xs uppercase tracking-[0.2em] text-zinc-500">04 — Workspace Integration</span>
              <span className="text-xs uppercase tracking-[0.2em] text-zinc-600">Image</span>
            </div>
          </div>

          {/* 05 — Full Page Layout Image */}
          <div className="col-span-12 mt-12 md:mt-24 w-full h-fit">
            <div className="w-full h-fit bg-white/5 overflow-visible">
              <motion.img
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] as const }}
                src="/img/portfolio/osol/osol.png"
                alt="Osol Full Page Design Layout"
                className="w-full h-auto object-contain opacity-100 block"
              />
            </div>
            <div className="flex items-center justify-between mt-6 px-1">
              <span className="text-xs uppercase tracking-[0.2em] text-zinc-500">05 — Full Page Layout</span>
              <span className="text-xs uppercase tracking-[0.2em] text-zinc-600">Image</span>
            </div>
          </div>

        </div>
      </section>

      {/* --- 5. CREDITS & SCOPE --- */}
      <section className="px-6 md:px-12 lg:px-24 py-24 md:py-40 border-t border-white/10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          <div className="md:col-span-3">
            <h2 className="text-xs uppercase tracking-[0.2em] text-zinc-500 mb-8 md:mb-0">Credits</h2>
          </div>

          <div className="md:col-span-5 flex flex-col gap-6">
            {credits.map((credit, i) => (
              <motion.div
                key={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="flex flex-col border-b border-white/10 pb-6 group hover:border-white/40 transition-colors"
              >
                <span className="text-zinc-500 text-xs uppercase tracking-widest mb-2">{credit.role}</span>
                <span className="text-xl md:text-2xl font-light text-zinc-200">{credit.name}</span>
              </motion.div>
            ))}
          </div>

          <div className="md:col-span-3 md:col-start-10 mt-12 md:mt-0">
            <h2 className="text-xs uppercase tracking-[0.2em] text-zinc-500 mb-8">Scope</h2>
            <motion.ul
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="flex flex-col gap-4 text-xl md:text-2xl font-light text-zinc-200"
            >
              {scope.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </motion.ul>
          </div>
        </div>
      </section>

      {/* --- 6. NEXT PROJECT FOOTER --- */}
      <section onClick={() => navigate("/work/supercomics")} className="h-[80vh] flex flex-col items-center justify-center border-t border-white/10 relative overflow-hidden group cursor-pointer bg-[#050505] hover:bg-white transition-colors duration-700 ease-in-out">
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-500 mb-8 z-10 group-hover:text-zinc-800 group-hover:-translate-y-4 transition-all duration-500">
            Next Project
          </p>

          <motion.h2 className="text-[13vw] leading-none font-bold uppercase tracking-tighter z-10 group-hover:text-black group-hover:scale-105 transition-all duration-700 ease-out">
            Super Comics
          </motion.h2>
        </section>
    </main>
  );
}