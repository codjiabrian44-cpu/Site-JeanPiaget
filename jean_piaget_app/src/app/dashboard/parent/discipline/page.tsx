import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import StudentDisciplineClient from "../../student/discipline/StudentDisciplineClient";

export default async function ParentDisciplinePage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "PARENT") {
    redirect("/login");
  }

  const userId = (session.user as any).id;
  const parent = await prisma.parentProfile.findUnique({
    where: { userId },
    include: { students: { include: { user: true } } }
  });

  if (!parent || parent.students.length === 0) {
    return <div className="p-8 text-red-500">Aucun enfant n'est rattaché à votre profil.</div>;
  }

  const cookieStore = cookies();
  const selectedChildId = cookieStore.get("selectedChildId")?.value;
  let student = parent.students.find((c: any) => c.id === selectedChildId);
  if (!student) student = parent.students[0];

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
        <h1 className="text-3xl font-bold font-outfit text-jp-ink">Comportement</h1>
        <p className="text-gray-500 mt-1">Consultez le dossier disciplinaire de {student.user.firstName}.</p>
      </div>

      <StudentDisciplineClient records={records} />
    </div>
  );
}
