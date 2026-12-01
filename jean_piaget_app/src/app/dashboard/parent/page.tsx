import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import StudentDashboardClient from "../student/StudentDashboardClient";
import { getBulletinData } from "@/app/dashboard/actions/bulletin";
import { cookies } from "next/headers";

export default async function ParentDashboardPage() {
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
    return <div className="p-8 text-red-500">Aucun enfant n'est rattaché à votre profil. Veuillez contacter l'administration.</div>;
  }

  // Récupérer l'enfant sélectionné via le cookie (géré par le layout)
  const cookieStore = cookies();
  const selectedChildId = cookieStore.get("selectedChildId")?.value;
  let student = parent.students.find((c: any) => c.id === selectedChildId);
  if (!student) student = parent.students[0];

  const activeTerm = await prisma.academicTerm.findFirst({
    where: { isActive: true }
  });

  if (!activeTerm) return <div className="p-8 text-red-500">Aucun trimestre actif.</div>;

  let bulletinStats = { moyenneGenerale: "-", rang: 0, effectif: 0, matieres: [] as any[] };
  try {
    const data = await getBulletinData(student.id, activeTerm.id);
    bulletinStats = {
      moyenneGenerale: data.footer.moyenneGenerale,
      rang: data.footer.rang,
      effectif: data.footer.effectif,
      matieres: data.matieres
    };
  } catch (e) {
    console.error("Erreur calcul bulletin pour parent:", e);
  }

  const rawRecentGrades = await prisma.grade.findMany({
    where: { studentId: student.id, termId: activeTerm.id },
    orderBy: { date: "desc" },
    take: 5,
    include: { assignment: { include: { subject: true } } }
  });

  const recentGrades = rawRecentGrades.map((g) => ({
    id: g.id,
    subject: g.assignment.subject.name,
    type: g.evaluationName,
    grade: `${g.value}/20`,
    date: g.date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })
  }));

  const absencesCount = await prisma.attendance.count({
    where: { studentId: student.id, status: "ABSENT" }
  });

  return (
    <div>
      <StudentDashboardClient 
        studentId={student.id} 
        termId={activeTerm.id} 
        studentName={student.user.firstName}
        moyenneGenerale={bulletinStats.moyenneGenerale}
        rang={`${bulletinStats.rang > 0 ? bulletinStats.rang : '-'} / ${bulletinStats.effectif}`}
        absences={absencesCount}
        recentGrades={recentGrades}
        matieres={bulletinStats.matieres}
      />
    </div>
  );
}
