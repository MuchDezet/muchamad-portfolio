"use client";
import React, { useRef, useState, useEffect, useMemo } from "react";
import {
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import PhotoWithWebGL from "../frontweb/PhotoWithWebGL";

// React Icons
import { FiGithub, FiArrowRight } from "react-icons/fi";
import { SiNextdotjs, SiReact, SiTypescript, SiLangchain } from "react-icons/si";
import {
  FaPlay,
  FaPause,
  FaBackwardStep,
  FaForwardStep,
  FaShuffle,
  FaPlus,
  FaClock,
} from "react-icons/fa6";

function WordSplit({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {text.split(' ').map((word, i, arr) => (
        <span key={i} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', paddingBottom: '0.1em' }}>
          <span className="w-inner" style={{ display: 'inline-block', transformOrigin: 'top left' }}>
            {word}{i < arr.length - 1 ? '\u00A0' : ''}
          </span>
        </span>
      ))}
    </span>
  );
}

// ─── PREMIUM SPOTIFY PLAYER (AWWWARDS MINIMALIST STYLE) ────────────────────
const PLAYER_STYLES = `
@keyframes marquee-scroll {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
.marquee-track {
  animation: marquee-scroll 15s linear infinite;
  width: max-content;
}
.marquee-paused {
  animation-play-state: paused !important;
}

/* Helper menyembunyikan batang scroll pada box lirik */
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
`;

// DATABASE LIRIK DENGAN TIMING DALAM DETIK
const DANEEN_LYRICS = [
  {
    "time": 0.00,
    "text": "The morning light finds you before I do,"
  },
  {
    "time": 7.00,
    "text": "Gilding every breath you take in gold"
  },
  {
    "time": 13.00,
    "text": "Kau seperti sungai yang tak pernah berhenti —"
  },
  {
    "time": 17.00,
    "text": "Flowing into every silence I've ever known"
  },
  {
    "time": 21.00,
    "text": "Your laughter lines the walls of this quiet room,"
  },
  {
    "time": 27.00,
    "text": "A warmth no winter ever dared to steal"
  },
  {
    "time": 34.00,
    "text": "Dalam matamu, rumah —"
  },
  {
    "time": 38.00,
    "text": "A place I didn't know I'd been searching for"
  },
  {
    "time": 44.00,
    "text": "Daneena, Daneena —"
  },
  {
    "time": 47.00,
    "text": "Mahkota yang tak butuh singgasana"
  },
  {
    "time": 51.00,
    "text": "You are the poetry the sky wrote first,"
  },
  {
    "time": 54.00,
    "text": "Before it ever learned to speak in stars"
  },
  {
    "time": 58.00,
    "text": "Daneena, Daneena —"
  },
  {
    "time": 61.00,
    "text": "Di setiap detak, namamu yang tersisa"
  },
  {
    "time": 65.00,
    "text": "Stay with me in the slow and golden hours,"
  },
  {
    "time": 68.00,
    "text": "My queen, my light, my everything entire"
  },
  {
    "time": 76.00,
    "text": "Silk and silence, that's how you move through me,"
  },
  {
    "time": 80.00,
    "text": "Like a river current underneath the skin"
  },
  {
    "time": 84.00,
    "text": "Kau bukan sekadar cinta yang kukenal —"
  },
  {
    "time": 90.00,
    "text": "You are the version of love I grew into"
  },
  {
    "time": 94.00,
    "text": "The world could fold its colors into grey,"
  },
  {
    "time": 97.00,
    "text": "And I would still find gardens in your name"
  },
  {
    "time": 104.00,
    "text": "Bersamamu, waktu tak terasa berlalu —"
  },
  {
    "time": 111.00,
    "text": "Every moment breathes like it's the last beautiful thing"
  },
  {
    "time": 118.00,
    "text": "Daneena, Daneena —"
  },
  {
    "time": 121.00,
    "text": "Mahkota yang tak butuh singgasana"
  },
  {
    "time": 125.00,
    "text": "You are the poetry the sky wrote first,"
  },
  {
    "time": 128.00,
    "text": "Before it ever learned to speak in stars"
  },
  {
    "time": 132.00,
    "text": "Daneena, Daneena —"
  },
  {
    "time": 135.00,
    "text": "Di setiap detak, namamu yang tersisa"
  },
  {
    "time": 138.00,
    "text": "Stay with me in the slow and golden hours,"
  },
  {
    "time": 142.00,
    "text": "My queen, my light, my everything entire"
  },
  {
    "time": 150.00,
    "text": "Bila malam datang dan bintang berbicara,"
  },
  {
    "time": 177.00,
    "text": "Mereka hanya mengulang namamu —"
  },
  {
    "time": 157.00,
    "text": "When the last light folds into the horizon,"
  },
  {
    "time": 160.00,
    "text": "I'll still be here, whispering Daneena"
  },
  {
    "time": 164.00,
    "text": "You are not a dream I'm afraid to wake from —"
  },
  {
    "time": 167.00,
    "text": "You are the morning I keep choosing to believe"
  },
  {
    "time": 170.00,
    "text": "Daneena... Daneena..."
  },
  {
    "time": 176.00,
    "text": "Selamanya, kamu adalah mahkotaku."
  }
];
function PremiumSpotifyPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const lyricsContainerRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rawTime, setRawTime] = useState(0); // Presisi desimal audio

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      setRawTime(audio.currentTime);
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };
    const onLoadedMeta = () => setDuration(audio.duration);
    const onEnded = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMeta);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMeta);
      audio.removeEventListener('ended', onEnded);
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(() => {});
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    const seekedTime = pct * audio.duration;

    audio.currentTime = seekedTime;
    setRawTime(seekedTime);
  };

  // Pencari lirik aktif menggunakan useMemo
  const activeLyricIndex = useMemo(() => {
    for (let i = DANEEN_LYRICS.length - 1; i >= 0; i--) {
      if (rawTime >= DANEEN_LYRICS[i].time) return i;
    }
    return 0;
  }, [rawTime]);

  // Efek Auto-scroll lirik ke tengah
  useEffect(() => {
    if (!lyricsContainerRef.current) return;
    const activeEl = lyricsContainerRef.current.querySelector(`[data-index="${activeLyricIndex}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeLyricIndex]);

  const displayCurrentTime = Math.floor(rawTime);
  const displayDuration = Math.floor(duration);
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="relative w-full max-w-md z-10 cursor-default mx-auto md:mx-0">
      <style>{PLAYER_STYLES}</style>
      <audio ref={audioRef} src="/song/daneen.mp3" preload="metadata" />

      {/* Obsidian Glass Card */}
      <div className="relative overflow-hidden rounded-[2rem] bg-[#050505]/80 backdrop-blur-3xl border border-white/[0.04] p-8">

        {/* Ultra-subtle Noise Texture */}
        <div
          className="absolute inset-0 opacity-[0.015] pointer-events-none mix-blend-screen"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          }}
        />

        {/* Content Container */}
        <div className="relative z-10 flex flex-col gap-6">
          
          {/* Top Section: Cover Art & Titles */}
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex items-end gap-[2px] h-[8px]">
                  {[0, 1, 2].map((bar) => (
                    <motion.div
                      key={bar}
                      className="w-[1.5px] bg-white/80 rounded-full"
                      animate={isPlaying ? { height: [2, 8, 3, 6, 2] } : { height: 2 }}
                      transition={{ duration: 0.8, repeat: isPlaying ? Infinity : 0, delay: bar * 0.15, ease: "easeInOut" }}
                    />
                  ))}
                </div>
                
                {/* DEBUGGER SINKRONISASI (Hapus/Ganti teksnya ke "Now Playing" jika ketukan sudah pas) */}
                <span className="text-[8px] font-mono text-emerald-400 tracking-[0.2em] uppercase bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/20">
                  {isPlaying ? `SYNC: ${rawTime.toFixed(2)}s` : "PAUSED"}
                </span>

              </div>
              <button className="text-white/30 hover:text-white transition-colors">
                <FaPlus size={14} />
              </button>
            </div>

            <div className="flex flex-row items-center gap-6">
              <div className="relative w-28 h-28 flex-shrink-0">
                <motion.div
                  className="w-full h-full rounded-2xl overflow-hidden relative border border-white/5 bg-[#121212]"
                  animate={isPlaying ? { scale: [1, 1.01, 1] } : { scale: 1 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                >
                  <img
                    src="/img/photo/daneen.png"
                    alt="Daneen Cover Art"
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-center">
                <div className="overflow-hidden">
                  <div className={`flex whitespace-nowrap ${isPlaying ? "marquee-track" : "marquee-paused"}`}>
                    {Array.from({ length: 4 }).map((_, i) => (
                      <h4 key={i} className="text-2xl font-light text-white tracking-wide px-6 flex-shrink-0" aria-hidden={i > 0}>
                        Queen What I Want&nbsp;•&nbsp;
                      </h4>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-white/40 font-light tracking-wider uppercase truncate mt-1">
                  Made by me
                </p>
              </div>
            </div>
          </div>

          {/* ─── SCROLLING LYRICS BOX DENGAN EFEK FADE MASKING ─── */}
          <div 
            className="relative h-24 w-full rounded-xl bg-white/[0.015] border border-white/[0.03] px-4 overflow-hidden"
            style={{
              maskImage: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,1) 28%, rgba(0,0,0,1) 72%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,1) 28%, rgba(0,0,0,1) 72%, transparent 100%)'
            }}
          >
            <div ref={lyricsContainerRef} className="h-full overflow-y-scroll no-scrollbar flex flex-col gap-3 py-8 select-none pointer-events-none">
              {DANEEN_LYRICS.map((item, idx) => {
                const isActive = idx === activeLyricIndex;
                const isPassed = idx < activeLyricIndex;
                return (
                  <motion.p
                    key={idx}
                    data-index={idx}
                    layout
                    className={`text-center text-xs md:text-sm transition-all duration-300 px-1 ${
                      isActive 
                        ? "text-white font-medium scale-105 opacity-100 drop-shadow-[0_0_12px_rgba(255,255,255,0.35)]" 
                        : isPassed 
                        ? "text-white/25 scale-95 opacity-30" 
                        : "text-white/10 scale-95 opacity-15"
                    }`}
                  >
                    {item.text}
                  </motion.p>
                );
              })}
            </div>
          </div>
          {/* ─────────────────────────────────────────────────── */}

          {/* Progress Bar */}
          <div className="flex flex-col gap-2">
            <div className="w-full h-[3px] bg-white/10 rounded-full overflow-hidden cursor-pointer" onClick={handleSeek}>
              <div className="h-full bg-white/70 rounded-full" style={{ width: `${progress}%`, transition: 'width 0.1s linear' }} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-white/40 font-mono tracking-wider">{fmt(displayCurrentTime)}</span>
              <span className="text-[10px] text-white/40 font-mono tracking-wider">{fmt(displayDuration)}</span>
            </div>
          </div>

          {/* High-End Playback Controls */}
          <div className="flex items-center justify-between px-2">
            <button className="text-white/30 hover:text-white transition-colors"><FaShuffle size={14} /></button>
            <div className="flex items-center gap-6">
              <button className="text-white/50 hover:text-white transition-colors"><FaBackwardStep size={16} /></button>
              <button
                onClick={togglePlay}
                className="relative w-14 h-14 rounded-full bg-white flex items-center justify-center text-black shadow-[0_10px_20px_rgba(255,255,255,0.1)] hover:scale-105 transition-all"
              >
                {isPlaying ? <FaPause size={14} /> : <FaPlay size={14} className="ml-[2px]" />}
              </button>
              <button className="text-white/50 hover:text-white transition-colors"><FaForwardStep size={16} /></button>
            </div>
            <button className="text-white/30 hover:text-white transition-colors"><FaClock size={14} /></button>
          </div>
        </div>
      </div>
    </div>
  );
}
// ───────────────────────────────────────────────────────────────────────────

export default function About() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  // Parallax effects
  const yHeader = useTransform(scrollYProgress, [0, 1], [0, 100]);
  const yText1 = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const yText2 = useTransform(scrollYProgress, [0, 1], [40, -80]);
  const yImage = useTransform(scrollYProgress, [0, 1], [-30, 30]);
  const scaleImage = useTransform(scrollYProgress, [0, 1], [1.1, 1]);

  const socialLinks = [
    {
      href: "https://github.com/MuchDezet",
      label: "GitHub",
      icon: <FiGithub size={16} />,
    },
  ];

  const stackIcons = [
    { icon: <SiReact size={14} />, label: "React" },
    { icon: <SiNextdotjs size={14} />, label: "Next.js" },
    { icon: <SiTypescript size={14} />, label: "TypeScript" },
    { icon: <SiLangchain size={14} />, label: "LangChain" },
  ];

  // Refs for entrance animations
  const headerLineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const leftColRef = useRef<HTMLDivElement>(null);
  const middleColRef = useRef<HTMLDivElement>(null);
  const musicWrapperRef = useRef<HTMLDivElement>(null);
  const imageEnterRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);

  // GSAP ENTRANCE ANIMATIONS
  useEffect(() => {
    if (typeof window === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);
    const tweens: gsap.core.Tween[] = [];

    // Header lines
    const headerLines = headerLineRefs.current.filter(Boolean) as HTMLDivElement[];
    headerLines.forEach((line, i) => {
      const words = line.querySelectorAll<HTMLElement>('.w-inner');
      if (words.length) {
        gsap.set(words, { y: '160%', opacity: 0, rotationX: -80, scale: 0.8, filter: 'blur(8px)' });
        tweens.push(gsap.to(words, {
          y: '0%', opacity: 1, rotationX: 0, scale: 1, filter: 'blur(0px)',
          duration: 1.6, stagger: 0.04, ease: 'expo.out',
          scrollTrigger: { trigger: line, start: 'top 85%', toggleActions: 'play none none reverse' },
          delay: i * 0.1,
        }) as gsap.core.Tween);
      }
    });

    // Left text column
    if (leftColRef.current) {
      gsap.set(leftColRef.current, { opacity: 0, y: 60, filter: 'blur(6px)' });
      tweens.push(gsap.to(leftColRef.current, {
        opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.2, ease: 'expo.out',
        scrollTrigger: { trigger: leftColRef.current, start: 'top 85%', toggleActions: 'play none none reverse' },
      }) as gsap.core.Tween);
    }

    // Middle text column
    if (middleColRef.current) {
      gsap.set(middleColRef.current, { opacity: 0, y: 60, filter: 'blur(6px)' });
      tweens.push(gsap.to(middleColRef.current, {
        opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.2, ease: 'expo.out', delay: 0.15,
        scrollTrigger: { trigger: middleColRef.current, start: 'top 85%', toggleActions: 'play none none reverse' },
      }) as gsap.core.Tween);
    }

    // Music player wrapper
    if (musicWrapperRef.current) {
      gsap.set(musicWrapperRef.current, { opacity: 0, y: 40, scale: 0.95 });
      tweens.push(gsap.to(musicWrapperRef.current, {
        opacity: 1, y: 0, scale: 1, duration: 1.4, ease: 'expo.out',
        scrollTrigger: { trigger: musicWrapperRef.current, start: 'top 90%', toggleActions: 'play none none reverse' },
      }) as gsap.core.Tween);
    }

    // Image column
    if (imageEnterRef.current) {
      gsap.set(imageEnterRef.current, { opacity: 0, y: 80, scale: 0.9, filter: 'blur(10px)' });
      tweens.push(gsap.to(imageEnterRef.current, {
        opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 1.8, ease: 'expo.out',
        scrollTrigger: { trigger: imageEnterRef.current, start: 'top 85%', toggleActions: 'play none none reverse' },
      }) as gsap.core.Tween);
    }

    // Tagline
    if (taglineRef.current) {
      gsap.set(taglineRef.current, { opacity: 0, x: -40, filter: 'blur(5px)' });
      tweens.push(gsap.to(taglineRef.current, {
        opacity: 1, x: 0, filter: 'blur(0px)', duration: 1.4, ease: 'expo.out',
        scrollTrigger: { trigger: taglineRef.current, start: 'top 90%', toggleActions: 'play none none reverse' },
      }) as gsap.core.Tween);
    }

    // Stack icons
    if (stackRef.current) {
      gsap.set(stackRef.current, { opacity: 0, y: 20 });
      tweens.push(gsap.to(stackRef.current, {
        opacity: 1, y: 0, duration: 1, ease: 'expo.out', delay: 0.2,
        scrollTrigger: { trigger: stackRef.current, start: 'top 92%', toggleActions: 'play none none reverse' },
      }) as gsap.core.Tween);
    }

    return () => {
      tweens.forEach((t) => t.kill());
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen bg-[#0a0a0a] text-[#e0e0e0] font-sans selection:bg-white selection:text-black overflow-hidden"
    >
      {/* Top Header Section (Hero) */}
      <div className="w-full px-6 md:px-12 lg:px-20 min-h-[100svh] flex flex-col justify-center">
        <motion.div
          style={{ y: yHeader }}
          className="flex justify-end"
        >
          <div className="w-full md:w-[90%] lg:w-[85%] text-3xl sm:text-4xl md:text-5xl lg:text-[4.5rem] leading-[1.1] tracking-[-0.03em] font-light text-white">
            <div
              ref={(el) => { headerLineRefs.current[0] = el; }}
              className="flex justify-end md:justify-start md:ml-[25%] lg:ml-[35%] overflow-hidden pb-1"
              style={{ perspective: '1000px' }}
            >
              <WordSplit text="Muchamad Dzaki Fahrudin is" />
            </div>
            <div
              ref={(el) => { headerLineRefs.current[1] = el; }}
              className="overflow-hidden pb-1"
              style={{ perspective: '1000px' }}
            >
              <WordSplit text="a Fullstack Engineer, AI Agents Developer and UI/UX Designer" />
            </div>
            <div
              ref={(el) => { headerLineRefs.current[2] = el; }}
              className="overflow-hidden pb-1"
              style={{ perspective: '1000px' }}
            >
              <WordSplit text="who believes technology must serve humans," />
            </div>
            <div
              ref={(el) => { headerLineRefs.current[3] = el; }}
              className="overflow-hidden pb-1"
              style={{ perspective: '1000px' }}
            >
              <WordSplit text="not the other way around." />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Content Grid */}
      <div className="w-full px-6 md:px-12 lg:px-20 pb-24 md:pb-40">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-16 items-start">
          {/* Left Text Column */}
          <div ref={leftColRef} className="md:col-span-3 flex flex-col gap-10">
            <motion.div
              style={{ y: yText1 }}
              className="flex flex-col gap-10"
            >
            <div>
              <h3 className="text-white font-semibold text-lg md:text-xl mb-4 tracking-wide">
                Building End-to-End
              </h3>
              <p className="text-sm md:text-base leading-relaxed text-[#a0a0a0] mb-5">
                With 3 years of hands-on experience spanning startups, freelance
                projects, and real-world products, I treats every build as a
                complete system — from database schema to pixel-perfect interface.
              </p>
              <p className="text-sm md:text-base leading-relaxed text-[#a0a0a0] mb-5">
                My core stack — React, Next.js, TypeScript, and LangChain — is
                deliberately chosen for versatility, speed, and scale. Whether
                shipping an MVP in a weekend or engineering a platform built to
                last, the output is always clean, maintainable, and purposeful.
              </p>
              <p className="text-sm md:text-base leading-relaxed text-[#a0a0a0]">
                Good engineering isn&apos;t about complexity — it&apos;s about
                making the right trade-offs at the right time.
              </p>
            </div>

            <div>
              <h3 className="text-white font-semibold text-lg md:text-xl mb-4 tracking-wide">
                Designing with Intent
              </h3>
              <p className="text-sm md:text-base leading-relaxed text-[#a0a0a0]">
                UI/UX is the first conversation a product has with its user. I
                designs interfaces that feel inevitable: intuitive flows,
                meaningful micro-interactions, and visual systems that earn trust
                without demanding attention.
              </p>
            </div>

            {/* Outside the Terminal — Spotify Player */}
            <div>
              <h3 className="text-white font-semibold text-lg md:text-xl mb-4 tracking-wide">
                Outside the Terminal
              </h3>
              <div ref={musicWrapperRef} className="mt-6">
                <PremiumSpotifyPlayer />
              </div>
            </div>
            </motion.div>
          </div>

          {/* Middle Text Column */}
          <div ref={middleColRef} className="md:col-span-3 flex flex-col gap-10 md:pt-32">
            <motion.div
              style={{ y: yText2 }}
              className="flex flex-col gap-10"
            >
            <div>
              <p className="text-sm md:text-base leading-relaxed text-[#a0a0a0] mb-5">
                Every project — regardless of client or context — starts with a
                single question: what does this product need to become truly
                useful? The answer always lives at the intersection of engineering
                rigour, user empathy, and intelligent design.
              </p>
              <p className="text-sm md:text-base leading-relaxed text-[#a0a0a0]">
                I bring a versatile, human-first perspective shaped by real
                constraints, diverse industries, and a relentless curiosity about
                how technology can serve people better.
              </p>
            </div>

            <div>
              <h3 className="text-white font-semibold text-lg md:text-xl mb-4 tracking-wide">
                Automating with AI
              </h3>
              <p className="text-sm md:text-base leading-relaxed text-[#a0a0a0] mb-5">
                AI agents are not a trend — they are the next layer of product
                capability. I builds autonomous systems that handle real
                workflows: intelligent pipelines, LLM-powered tools via LangChain
                &amp; LangGraph, and agent architectures that reduce friction and
                amplify human potential.
              </p>
              <p className="text-sm md:text-base leading-relaxed text-[#a0a0a0]">
                The goal is never automation for its own sake. It&apos;s about
                finding the exact moments where a well-placed agent frees people
                to do their most meaningful work — and building that with
                precision.
              </p>
            </div>

            {/* Social Links */}
            <div>
              <h3 className="text-white font-semibold text-lg md:text-xl mb-4 tracking-wide">
                Find Me Here
              </h3>
              <div className="flex flex-col gap-3">
                {socialLinks.map((link, i) => (
                  <a
                    key={i}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 text-[#606060] hover:text-white transition-colors duration-300"
                  >
                    <span className="w-8 h-8 border border-[#1a1a1a] rounded-sm flex items-center justify-center group-hover:border-[#ffffff20] transition-colors duration-300">
                      {link.icon}
                    </span>
                    <span className="text-xs uppercase tracking-widest">
                      {link.label}
                    </span>
                    <span className="ml-auto text-[#2a2a2a] group-hover:text-[#404040] transition-colors duration-300">
                      <FiArrowRight size={12} />
                    </span>
                  </a>
                ))}
              </div>

              {/* Availability badge */}
              <div
                className="mt-6 inline-flex items-center gap-2 border border-[#1a1a1a] rounded-sm px-3 py-2"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className="text-[10px] text-[#606060] uppercase tracking-widest">
                  Open to opportunities
                </span>
              </div>
            </div>
            </motion.div>
          </div>

          {/* Right Image Column */}
          <div ref={imageEnterRef} className="md:col-span-6 relative mt-10 md:mt-0">
            <div className="overflow-hidden rounded-sm relative aspect-[4/5] md:aspect-auto md:h-[750px] w-full">
              <motion.div
                style={{ scale: scaleImage, y: yImage }}
                className="absolute inset-0 w-full h-[120%] -top-[10%]"
              >
                <PhotoWithWebGL
                  src="/img/photo/anjas.png"
                  alt="Muchamad Dzaki Fahrudin"
                  style={{ width: "100%", height: "100%" }}
                />
              </motion.div>
            </div>

            {/* Tagline and Stack below image */}
            <div ref={taglineRef} className="mt-6 flex flex-col md:flex-row items-start md:items-center gap-5">
              <div className="flex-shrink-0">
                <div className="text-[10px] sm:text-[11px] font-black leading-[1.1] tracking-[0.2em] uppercase">
                  <span className="text-[#6366f1] block">Fullstack</span>
                  <span className="text-[#a78bfa] block">AI Agents</span>
                  <span className="text-[#818cf8] block">UI / UX</span>
                  <span className="text-[#c4b5fd] block">Engineer</span>
                </div>
              </div>

              <div ref={stackRef} className="flex flex-col gap-3">
                <p className="text-[10px] md:text-xs text-[#606060] max-w-[250px] leading-relaxed uppercase tracking-wider">
                  Building AI agents that matter, products used at scale, and
                  contributing to open source — one commit at a time.
                </p>
                <div className="flex items-center gap-3">
                  {stackIcons.map((s, i) => (
                    <span
                      key={i}
                      title={s.label}
                      className="text-[#404040] hover:text-[#a0a0a0] transition-colors duration-200 cursor-default"
                    >
                      {s.icon}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}