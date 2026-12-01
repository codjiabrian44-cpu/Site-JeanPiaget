import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import ParentProgrammeClient from "../../parent/programme/ParentProgrammeClient";

export default async function StudentProgrammePage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "STUDENT") {
    redirect("/login");
  }

  const userId = (session.user as any).id;
  const student = await prisma.studentProfile.findUnique({
    where: { userId },
    include: { user: true, class: true }
  });

  if (!student) return <div className="p-8 text-red-500">Profil élève introuvable.</div>;

  // Récupérer le cahier de texte pour la classe de l'élève
  const curriculum = await prisma.curriculumProgression.findMany({
    where: { classId: student.classId },
    include: { subject: true },
    orderBy: { subject: { name: "asc" } }
  });

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h1 className="text-3xl font-bold font-outfit text-jp-ink">Cahier de Texte</h1>
        <p className="text-gray-500 mt-1">Consultez la progression de votre programme scolaire.</p>
      </div>

      <ParentProgrammeClient 
        curriculum={curriculum} 
        studentName="Vous"
        className={student.class?.name || "Inconnue"}
      />
    </div>
  );
}
