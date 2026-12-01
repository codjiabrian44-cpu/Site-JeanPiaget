import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import ParentPresencesClient from "../../parent/presences/ParentPresencesClient";

export default async function StudentPresencesPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "STUDENT") {
    redirect("/login");
  }

  const userId = (session.user as any).id;
  const student = await prisma.studentProfile.findUnique({
    where: { userId },
  });

  if (!student) return <div className="p-8 text-red-500">Profil élève introuvable.</div>;

  // Fetch absences and lates for this student
  const attendances = await prisma.attendance.findMany({
    where: { studentId: student.id, status: { in: ["ABSENT", "LATE", "EXCUSED"] } },
    include: { assignment: { include: { subject: true } } },
    orderBy: { date: "desc" }
  });

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h1 className="text-3xl font-bold font-outfit text-jp-ink">Assiduité</h1>
        <p className="text-gray-500 mt-1">Consultez votre historique d'absences et de retards.</p>
      </div>

      <ParentPresencesClient attendances={attendances} />
    </div>
  );
}
