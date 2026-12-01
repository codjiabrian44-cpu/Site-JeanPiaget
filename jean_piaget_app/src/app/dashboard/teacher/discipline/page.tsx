import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import TeacherDisciplineClient from "./TeacherDisciplineClient";

export default async function TeacherDisciplinePage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "TEACHER") {
    redirect("/login");
  }

  const userId = (session.user as any).id;
  const teacher = await prisma.teacherProfile.findUnique({ where: { userId } });
  if (!teacher) return <div className="p-8 text-red-500">Profil introuvable.</div>;

  const assignments = await prisma.teachingAssignment.findMany({
    where: { teacherId: teacher.id },
    include: {
      subject: true,
      class: {
        include: {
          students: {
            include: { user: true },
            orderBy: { user: { lastName: "asc" } }
          }
        }
      }
    },
    orderBy: { class: { name: "asc" } }
  });

  const records = await prisma.disciplineRecord.findMany({
    where: { teacherId: teacher.id },
    include: {
      student: { include: { user: true } }
    },
    orderBy: { date: "desc" }
  });

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h1 className="text-3xl font-bold font-outfit text-jp-ink">Signalements</h1>
        <p className="text-gray-500 mt-1">Gérez le comportement et la discipline de vos élèves.</p>
      </div>

      <TeacherDisciplineClient assignments={assignments} records={records} />
    </div>
  );
}
