import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import StudentArchivesClient from "./StudentArchivesClient";

export default async function StudentArchivesPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "STUDENT") {
    redirect("/login");
  }

  const userId = (session.user as any).id;
  const student = await prisma.studentProfile.findUnique({
    where: { userId },
    include: { class: true }
  });

  if (!student) {
    return <div className="p-8 text-red-500">Profil élève introuvable.</div>;
  }

  // Fetch all archives for this student's class
  const archives = await prisma.archive.findMany({
    where: { classId: student.classId },
    include: { subject: true },
    orderBy: { year: "desc" }
  });

  // Extract unique subjects for the filter
  const subjects = Array.from(new Set(archives.map(a => a.subject.name)));

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h1 className="text-3xl font-bold font-outfit text-jp-ink">Anciennes Épreuves</h1>
        <p className="text-gray-500 mt-1">Consultez les annales et corrigés mis à disposition par vos professeurs pour la classe de {student.class.name}.</p>
      </div>

      <StudentArchivesClient archives={archives} subjects={subjects} />
    </div>
  );
}
