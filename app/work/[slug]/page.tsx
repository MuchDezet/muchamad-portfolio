"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { useParams } from "next/navigation";
import Matera from "@/app/components/page/workpage/Matera";
import Chance from "@/app/components/page/workpage/Chance";
import Silvr from "@/app/components/page/workpage/Silvr";
import Intra from "@/app/components/page/workpage/Intra";
import Orus from "@/app/components/page/workpage/Orus";
import Malibou from "@/app/components/page/workpage/Malibou";
import Zefir from "@/app/components/page/workpage/Zefir";
import Heysimon from "@/app/components/page/workpage/Heysimon";
import Osol from "@/app/components/page/workpage/Osol";
import Super from "@/app/components/page/workpage/Super";
import Buana from "@/app/components/page/workpage/Buana";
import Getall from "@/app/components/page/workpage/Getall";

const projectComponents: Record<string, React.ComponentType> = {
  matera: Matera,
  chance: Chance,
  silvr: Silvr,
  "intramuros-magazine": Intra,
  "orus-energy": Orus,
  malibou: Malibou,
  zefir: Zefir,
  heysimon: Heysimon,
  osol: Osol,
  supercomics: Super,
  buana: Buana,
  getall: Getall,
};

export default function WorkProjectPage() {
  const params = useParams();
  const slug = params?.slug as string;

  useEffect(() => {
    // Signal the fixed Nav to hide on project detail pages
    document.documentElement.dataset.navTheme = "dark";
    window.dispatchEvent(new Event("nav-theme-change"));

    return () => {
      delete document.documentElement.dataset.navTheme;
      window.dispatchEvent(new Event("nav-theme-change"));
    };
  }, []);

  const ProjectComponent = projectComponents[slug];

  if (!ProjectComponent) {
    return (
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] as const }}
        className="min-h-screen bg-[#050505] text-white flex items-center justify-center"
      >
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Project Not Found</h1>
          <p className="text-zinc-400">The project you're looking for doesn't exist.</p>
        </div>
      </motion.main>
    );
  }

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] as const }}
    >
      <ProjectComponent />
    </motion.main>
  );
}
