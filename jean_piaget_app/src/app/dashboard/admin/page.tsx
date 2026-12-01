import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Users, BookOpen, GraduationCap, ArrowRight } from "lucide-react";
import AdminDashboardClient from "./AdminDashboardClient";

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  // Statistiques Administrateur
  const totalStudents = await prisma.studentProfile.count();
  const totalTeachers = await prisma.teacherProfile.count();
  const totalClasses = await prisma.class.count();

  // Données de gestion (Déjà implémenté à l'étape 2)
  const levels = await prisma.level.findMany({ orderBy: { name: "asc" } });
  const tracks = await prisma.track.findMany();
  const classes = await prisma.class.findMany({
    include: { level: true, track: true },
    orderBy: [{ level: { name: "asc" } }, { name: "asc" }]
  });
  const subjects = await prisma.subject.findMany({ orderBy: { name: "asc" } });
  const coefficients = await prisma.coefficient.findMany();
  const teachers = await prisma.teacherProfile.findMany({
    include: {
      user: true,
      assignments: {
        include: { subject: true, class: { include: { level: true } } }
      }
    },
    orderBy: { user: { lastName: "asc" } }
  });

  return (
    <div className="space-y-8">
      {/* SECTION : STATISTIQUES GLOBALES */}
      <div className="mb-4">
        <h1 className="text-3xl font-bold font-outfit text-jp-ink">Vue d'ensemble Admin</h1>
        <p className="text-gray-500 mt-1">Statistiques globales de l'établissement.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Élèves inscrits</p>
            <h3 className="text-2xl font-bold font-outfit">{totalStudents}</h3>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-100 text-green-600 flex items-center justify-center">
            <GraduationCap size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Professeurs</p>
            <h3 className="text-2xl font-bold font-outfit">{totalTeachers}</h3>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
            <BookOpen size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Classes Actives</p>
            <h3 className="text-2xl font-bold font-outfit">{totalClasses}</h3>
          </div>
        </div>
      </div>

      <hr className="border-gray-200" />

      {/* SECTION : GESTION DES DONNÉES (Étape 2) */}
      <div>
         <h2 className="text-xl font-bold font-outfit text-jp-ink mb-4">Gestion des données de référence</h2>
         <AdminDashboardClient 
            levels={levels} 
            tracks={tracks} 
            classes={classes} 
            subjects={subjects} 
            coefficients={coefficients}
            teachers={teachers}
         />
      </div>
    </div>
  );
}
