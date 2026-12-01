import prisma from "@/lib/prisma";
import TeacherNotesClient from "./TeacherNotesClient";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function TeacherNotesPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "TEACHER") {
    redirect("/login");
  }

  const userId = (session.user as any).id;
  const teacher = await prisma.teacherProfile.findUnique({
    where: { userId },
  });

  if (!teacher) {
    return <div className="p-8 text-center text-red-500">Profil professeur introuvable.</div>;
  }

  // On récupère uniquement LES AFFECTATIONS DE CE PROFESSEUR
  const assignments = await prisma.teachingAssignment.findMany({
    where: { teacherId: teacher.id },
    include: {
      subject: true,
      class: {
        include: {
          students: {
            include: {
              user: true,
              grades: {
                where: { assignment: { teacherId: teacher.id } } // On charge uniquement les notes données par ce prof
              }
            },
            orderBy: { user: { lastName: 'asc' } }
          }
        }
      }
    }
  });

  const terms = await prisma.academicTerm.findMany({
    where: { isActive: true }, // On pourrait tout charger, mais c'est mieux de limiter aux trimestres actifs
    include: { academicYear: true }
  });

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-outfit text-gray-900">Saisie des Notes</h1>
        <p className="text-gray-500 mt-1">Sélectionnez l'une de vos classes pour enregistrer les évaluations.</p>
      </div>

      <TeacherNotesClient assignments={assignments} terms={terms} />
    </div>
  );
}
