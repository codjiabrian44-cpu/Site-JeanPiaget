import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import TeacherProgrammeClient from "./TeacherProgrammeClient";

export default async function TeacherProgrammePage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "TEACHER") {
    redirect("/login");
  }

  const userId = (session.user as any).id;
  const teacher = await prisma.teacherProfile.findUnique({ where: { userId } });
  if (!teacher) return <div className="p-8 text-red-500">Profil introuvable.</div>;

  // Récupérer les affectations du professeur
  const assignments = await prisma.teachingAssignment.findMany({
    where: { teacherId: teacher.id },
    include: {
      subject: true,
      class: true
    },
    orderBy: { class: { name: "asc" } }
  });

  const assignmentIds = assignments.map(a => a.classId + "-" + a.subjectId);

  // Récupérer tous les chapitres liés aux classes/matières du prof
  const rawCurriculum = await prisma.curriculumProgression.findMany();
  
  // On filtre grossièrement ici, le reste sera fait côté client pour plus de fluidité
  const curriculum = rawCurriculum.filter(c => assignmentIds.includes(c.classId + "-" + c.subjectId));

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h1 className="text-3xl font-bold font-outfit text-jp-ink">Cahier de Texte</h1>
        <p className="text-gray-500 mt-1">Gérez la progression de votre programme scolaire classe par classe.</p>
      </div>

      <TeacherProgrammeClient assignments={assignments} curriculum={curriculum} />
    </div>
  );
}
