import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import StudentDisciplineClient from "./StudentDisciplineClient";

export default async function StudentDisciplinePage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "STUDENT") {
    redirect("/login");
  }

  const userId = (session.user as any).id;
  const student = await prisma.studentProfile.findUnique({ where: { userId } });
  if (!student) return <div className="p-8 text-red-500">Profil introuvable.</div>;

  const records = await prisma.disciplineRecord.findMany({
    where: { studentId: student.id },
    include: {
      teacher: { include: { user: true } },
      subject: true
    },
    orderBy: { date: "desc" }
  });

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h1 className="text-3xl font-bold font-outfit text-jp-ink">Mon Comportement</h1>
        <p className="text-gray-500 mt-1">Consultez l'historique de vos signalements disciplinaires.</p>
      </div>

      <StudentDisciplineClient records={records} />
    </div>
  );
}
