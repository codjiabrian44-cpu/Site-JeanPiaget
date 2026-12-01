"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import ThreeBackground from "@/components/ThreeBackground";
import { ArrowRight, BookOpen, User, Users, Shield } from "lucide-react";
import { useState } from "react";

export default function Home() {
  const [lang, setLang] = useState<"fr" | "en">("fr");
  
  const content = {
    fr: {
      title: "L'Excellence Éducative",
      subtitle: "Portail Jean Piaget 1",
      description: "La plateforme de suivi scolaire de nouvelle génération. Connectez-vous à votre espace dédié pour suivre l'évolution, les notes et les archives de l'année.",
      student: "Espace Élève",
      parent: "Espace Parent",
      teacher: "Espace Enseignant",
      admin: "Administration",
      langSwitch: "Switch to English"
    },
    en: {
      title: "Educational Excellence",
      subtitle: "Jean Piaget 1 Portal",
      description: "The next-generation school monitoring platform. Log in to your dedicated space to track progress, grades, and yearly archives.",
      student: "Student Space",
      parent: "Parent Space",
      teacher: "Teacher Space",
      admin: "Administration",
      langSwitch: "Passer en Français"
    }
  };
  
  const t = content[lang];

  return (
    <main className="relative min-h-screen overflow-hidden bg-jp-ink text-white font-inter">
      {/* 3D Background layer */}
      <ThreeBackground />

      {/* UI Layer */}
      <div className="relative z-10 flex flex-col min-h-screen p-6 sm:p-12 lg:p-24 backdrop-blur-sm bg-jp-ink/40">
        
        {/* Header */}
        <header className="flex justify-between items-center w-full max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-jp-ink font-bold text-2xl font-outfit shadow-lg shadow-white/20">
              JP
            </div>
            <span className="font-outfit font-semibold text-xl tracking-wide">Jean Piaget 1</span>
          </motion.div>
          
          <motion.button 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => setLang(lang === "fr" ? "en" : "fr")}
            className="px-4 py-2 rounded-full border border-white/20 hover:bg-white/10 transition backdrop-blur-md text-sm font-medium"
          >
            {t.langSwitch}
          </motion.button>
        </header>

        {/* Main Content */}
        <div className="flex-1 flex flex-col lg:flex-row items-center justify-center max-w-7xl mx-auto w-full gap-12 lg:gap-24 mt-12 lg:mt-0">
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="flex-1 text-center lg:text-left"
          >
            <h2 className="text-jp-primaryLight font-semibold tracking-wider uppercase text-sm mb-4">{t.subtitle}</h2>
            <h1 className="text-5xl lg:text-7xl font-bold font-outfit mb-6 leading-tight">
              {t.title}
            </h1>
            <p className="text-lg lg:text-xl text-gray-300 max-w-2xl mx-auto lg:mx-0 mb-10 leading-relaxed">
              {t.description}
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="flex-1 w-full max-w-md grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <RoleCard href="/login?role=student" icon={<BookOpen size={24}/>} title={t.student} color="bg-jp-green" delay={0.5} />
            <RoleCard href="/login?role=parent" icon={<Users size={24}/>} title={t.parent} color="bg-jp-primary" delay={0.6} />
            <RoleCard href="/login?role=teacher" icon={<User size={24}/>} title={t.teacher} color="bg-jp-red" delay={0.7} />
            <RoleCard href="/login?role=admin" icon={<Shield size={24}/>} title={t.admin} color="bg-white text-jp-ink" delay={0.8} />
          </motion.div>
        </div>
        
        {/* Footer */}
        <footer className="mt-auto pt-12 text-center text-sm text-gray-400">
          © {new Date().getFullYear()} Etablissement Jean Piaget 1.
        </footer>
      </div>
    </main>
  );
}

function RoleCard({ href, icon, title, color, delay }: { href: string, icon: React.ReactNode, title: string, color: string, delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ scale: 1.05, y: -5 }}
      whileTap={{ scale: 0.95 }}
    >
      <Link href={href} className={`flex flex-col items-center justify-center p-6 rounded-2xl h-40 shadow-xl backdrop-blur-md transition group border border-white/10 ${color.includes('bg-white') ? 'bg-white hover:bg-gray-100 text-jp-ink' : 'bg-white/10 hover:bg-white/20 text-white'}`}>
        <div className={`mb-4 p-3 rounded-full ${color.includes('bg-white') ? 'bg-gray-100' : color} shadow-lg`}>
          {icon}
        </div>
        <span className="font-semibold font-outfit">{title}</span>
      </Link>
    </motion.div>
  );
}
