import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import StudentArchivesClient from "../../student/archives/StudentArchivesClient";
import { cookies } from "next/headers";

export default async function ParentArchivesPage() {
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

  const cookieStore = cookies();
  const selectedChildId = cookieStore.get("selectedChildId")?.value;
  let student = parent.students.find((c: any) => c.id === selectedChildId);
  if (!student) student = parent.students[0];

  // Fetch archives for the selected student's class
  const archives = await prisma.archive.findMany({
    where: { classId: student.classId },
    include: { subject: true },
    orderBy: { year: "desc" }
  });

  const subjects = Array.from(new Set(archives.map(a => a.subject.name)));

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h1 className="text-3xl font-bold font-outfit text-jp-ink">Archives & Épreuves</h1>
        <p className="text-gray-500 mt-1">Téléchargez les annales et ressources pour accompagner la révision de votre enfant.</p>
      </div>

      <StudentArchivesClient archives={archives} subjects={subjects} />
    </div>
  );
}
