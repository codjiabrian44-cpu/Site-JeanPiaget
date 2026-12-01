import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import TeacherArchivesClient from "./TeacherArchivesClient";

export default async function TeacherArchivesPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "TEACHER") {
    redirect("/login");
  }

  const userId = (session.user as any).id;
  const teacher = await prisma.teacherProfile.findUnique({
    where: { userId },
    include: {
      assignments: {
        include: {
          class: true,
          subject: true,
        },
      },
    },
  });

  if (!teacher || teacher.assignments.length === 0) {
    return (
      <div className="p-8 text-center bg-white rounded-3xl border border-gray-100 shadow-sm">
        <h2 className="text-xl font-bold text-gray-800 mb-2">Aucune classe assignée</h2>
        <p className="text-gray-500">Vous devez être assigné à une classe pour pouvoir déposer des archives.</p>
      </div>
    );
  }

  // Obtenir les ID de classes et matières du prof
  const classIds = Array.from(new Set(teacher.assignments.map(a => a.classId)));
  const subjectIds = Array.from(new Set(teacher.assignments.map(a => a.subjectId)));

  // Récupérer les archives qui correspondent à ces classes/matières
  const archives = await prisma.archive.findMany({
    where: {
      classId: { in: classIds },
      subjectId: { in: subjectIds }
    },
    include: {
      class: true,
      subject: true
    },
    orderBy: {
      year: "desc"
    }
  });

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h1 className="text-3xl font-bold font-outfit text-jp-ink">Dépôt d'Archives</h1>
        <p className="text-gray-500 mt-1">Partagez d'anciennes épreuves ou des corrigés-types avec vos élèves.</p>
      </div>

      <TeacherArchivesClient 
        assignments={teacher.assignments} 
        archives={archives} 
      />
    </div>
  );
}
