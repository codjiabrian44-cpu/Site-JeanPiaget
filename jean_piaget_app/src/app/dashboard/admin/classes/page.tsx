import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import AdminClassesClient from "./AdminClassesClient";

export default async function AdminClassesPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  // Récupérer le référentiel complet pour l'affichage
  const levels = await prisma.level.findMany({
    include: {
      classes: {
        include: { track: true },
        orderBy: { name: "asc" }
      }
    },
    orderBy: [
      { cycle: "asc" },
      { name: "asc" }
    ]
  });

  const tracks = await prisma.track.findMany({
    orderBy: { name: "asc" }
  });

  const subjects = await prisma.subject.findMany({
    orderBy: { name: "asc" }
  });

  const coefficients = await prisma.coefficient.findMany();

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h1 className="text-3xl font-bold font-outfit text-jp-ink">Référentiel Scolaire</h1>
        <p className="text-gray-500 mt-1">Gérez les niveaux, les classes, les matières et les coefficients.</p>
      </div>

      <AdminClassesClient 
        levels={levels} 
        tracks={tracks} 
        subjects={subjects} 
        coefficients={coefficients}
      />
    </div>
  );
}
