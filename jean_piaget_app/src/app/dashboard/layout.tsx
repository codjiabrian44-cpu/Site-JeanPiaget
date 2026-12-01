"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2, Menu, Bell, Search, User, LogOut, ChevronDown, Book, GraduationCap, Calendar, FileText, Home } from "lucide-react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Example role for UI preview until session is ready
  const role = session?.user?.role || "STUDENT"; // Default preview
  const userName = session?.user?.name || "Eleve Demo";

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-jp-ink flex items-center justify-center">
        <Loader2 className="animate-spin text-jp-primary w-12 h-12" />
      </div>
    );
  }

  const navItems = {
    STUDENT: [
      { name: "Vue d'ensemble", icon: <Home size={20} />, path: "/dashboard/student" },
      { name: "Mes Notes", icon: <GraduationCap size={20} />, path: "/dashboard/student/notes" },
      { name: "Présences", icon: <Calendar size={20} />, path: "/dashboard/student/presences" },
      { name: "Programme", icon: <Book size={20} />, path: "/dashboard/student/programme" },
      { name: "Comportement", icon: <FileText size={20} />, path: "/dashboard/student/discipline" },
      { name: "Anciennes Épreuves", icon: <FileText size={20} />, path: "/dashboard/student/archives" },
    ],
    PARENT: [
      { name: "Vue d'ensemble", icon: <Home size={20} />, path: "/dashboard/parent" },
      { name: "Notes des enfants", icon: <GraduationCap size={20} />, path: "/dashboard/parent/notes" },
      { name: "Assiduité", icon: <Calendar size={20} />, path: "/dashboard/parent/presences" },
      { name: "Suivi Programme", icon: <Book size={20} />, path: "/dashboard/parent/programme" },
      { name: "Comportement", icon: <FileText size={20} />, path: "/dashboard/parent/discipline" },
      { name: "Archives Épreuves", icon: <FileText size={20} />, path: "/dashboard/parent/archives" },
    ],
    TEACHER: [
      { name: "Mes Classes", icon: <Home size={20} />, path: "/dashboard/teacher" },
      { name: "Saisie des Notes", icon: <GraduationCap size={20} />, path: "/dashboard/teacher/notes" },
      { name: "Appel & Présences", icon: <Calendar size={20} />, path: "/dashboard/teacher/presences" },
      { name: "Progression", icon: <Book size={20} />, path: "/dashboard/teacher/programme" },
      { name: "Signalements", icon: <FileText size={20} />, path: "/dashboard/teacher/discipline" },
      { name: "Dépôt d'Archives", icon: <FileText size={20} />, path: "/dashboard/teacher/archives" },
    ],
    ADMIN: [
      { name: "Statistiques", icon: <Home size={20} />, path: "/dashboard/admin" },
      { name: "Utilisateurs", icon: <User size={20} />, path: "/dashboard/admin/users" },
      { name: "Classes & Matières", icon: <Book size={20} />, path: "/dashboard/admin/classes" },
      { name: "Justifications", icon: <FileText size={20} />, path: "/dashboard/admin/absences" },
      { name: "Discipline globale", icon: <FileText size={20} />, path: "/dashboard/admin/discipline" },
    ]
  };

  const currentNav = navItems[role as keyof typeof navItems] || navItems.STUDENT;

  return (
    <div className="min-h-screen bg-gray-50 flex overflow-hidden font-inter">
      {/* Sidebar */}
      <motion.aside 
        initial={{ width: 280 }}
        animate={{ width: sidebarOpen ? 280 : 80 }}
        className="bg-jp-ink text-white h-screen flex flex-col transition-all duration-300 relative z-20 shadow-2xl"
      >
        <div className="h-20 flex items-center justify-center border-b border-white/10 px-4">
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-jp-ink font-bold font-outfit shadow-md shrink-0">
            JP
          </div>
          {sidebarOpen && (
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="ml-3 font-outfit font-bold text-lg whitespace-nowrap"
            >
              Jean Piaget 1
            </motion.span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-3 space-y-2">
          {currentNav.map((item, index) => (
            <Link 
              key={index} 
              href={item.path}
              className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-white/10 transition-colors group text-gray-300 hover:text-white"
            >
              <div className="text-gray-400 group-hover:text-jp-primaryLight transition-colors">
                {item.icon}
              </div>
              {sidebarOpen && <span className="font-medium whitespace-nowrap text-sm">{item.name}</span>}
            </Link>
          ))}
        </div>

        <div className="p-4 border-t border-white/10">
          <button 
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-jp-red/20 text-jp-red hover:text-red-400 transition-colors"
            onClick={() => signOut({ callbackUrl: '/login' })}
          >
            <LogOut size={20} />
            {sidebarOpen && <span className="font-medium text-sm whitespace-nowrap">Déconnexion</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0 z-10 shadow-sm">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition"
            >
              <Menu size={24} />
            </button>
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Rechercher..." 
                className="pl-10 pr-4 py-2 bg-gray-100 border-none rounded-full text-sm focus:ring-2 focus:ring-jp-primary/20 w-64 transition-all focus:bg-white focus:shadow-md outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 rounded-full hover:bg-gray-100 text-gray-600 transition">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-jp-red rounded-full border-2 border-white"></span>
            </button>
            
            <div className="flex items-center gap-3 pl-4 border-l border-gray-200 cursor-pointer hover:bg-gray-50 p-2 rounded-xl transition">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-jp-primary to-jp-green flex items-center justify-center text-white font-bold text-sm shadow-sm">
                {userName.charAt(0)}
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-semibold text-gray-800">{userName}</p>
                <p className="text-xs text-gray-500 font-medium">{role}</p>
              </div>
              <ChevronDown size={16} className="text-gray-400" />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-[#F8FAFC]">
          {children}
        </main>
      </div>
    </div>
  );
}
