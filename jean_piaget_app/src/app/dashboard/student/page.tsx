import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import StudentDashboardClient from "./StudentDashboardClient";
import { getBulletinData } from "@/app/dashboard/actions/bulletin";

export default async function StudentDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "STUDENT") {
    redirect("/login");
  }

  const userId = (session.user as any).id;
  const student = await prisma.studentProfile.findUnique({
    where: { userId },
    include: { user: true }
  });

  if (!student) return <div className="p-8 text-red-500">Profil élève introuvable.</div>;

  const activeTerm = await prisma.academicTerm.findFirst({
    where: { isActive: true }
  });

  if (!activeTerm) return <div className="p-8 text-red-500">Aucun trimestre actif.</div>;

  // 1. Appel du moteur de bulletin pour avoir la vraie moyenne générale et le rang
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
    console.error("Erreur calcul bulletin:", e);
  }

  // 2. Dernières notes saisies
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

  // 3. Calcul du taux d'absences (mock si non connecté au vrai modèle d'absences, mais on peut compter)
  const absencesCount = await prisma.attendance.count({
    where: { studentId: student.id, status: "ABSENT" }
  });

  return (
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
  );
}
