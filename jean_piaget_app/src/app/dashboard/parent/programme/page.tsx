import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import ParentProgrammeClient from "./ParentProgrammeClient";

export default async function ParentProgrammePage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "PARENT") {
    redirect("/login");
  }

  const userId = (session.user as any).id;
  const parent = await prisma.parentProfile.findUnique({
    where: { userId },
    include: { students: { include: { user: true, class: true } } }
  });

  if (!parent || parent.students.length === 0) {
    return <div className="p-8 text-red-500">Aucun enfant n'est rattaché à votre profil.</div>;
  }

  // Vérification stricte côté serveur
  const cookieStore = cookies();
  const selectedChildId = cookieStore.get("selectedChildId")?.value;
  let student = parent.students.find((c: any) => c.id === selectedChildId);
  if (!student) student = parent.students[0];

  // Récupérer le cahier de texte pour la classe de l'élève sélectionné
  const curriculum = await prisma.curriculumProgression.findMany({
    where: { classId: student.classId },
    include: { subject: true },
    orderBy: { subject: { name: "asc" } }
  });

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h1 className="text-3xl font-bold font-outfit text-jp-ink">Cahier de Texte</h1>
        <p className="text-gray-500 mt-1">Consultez la progression du programme scolaire de la classe de {student.user.firstName} ({student.class?.name}).</p>
      </div>

      <ParentProgrammeClient 
        curriculum={curriculum} 
        studentName={student.user.firstName}
        className={student.class?.name || "Inconnue"}
      />
    </div>
  );
}
