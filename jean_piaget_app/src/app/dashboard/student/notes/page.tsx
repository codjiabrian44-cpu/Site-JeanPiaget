import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { calculerMoyenneMatiere } from "@/lib/notes-calcul";
import StudentNotesClient from "./StudentNotesClient";

export default async function StudentNotesPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "STUDENT") {
    redirect("/login");
  }

  const userId = (session.user as any).id;
  const student = await prisma.studentProfile.findUnique({
    where: { userId },
  });

  if (!student) return <div className="p-8 text-red-500">Profil introuvable.</div>;

  const activeTerm = await prisma.academicTerm.findFirst({
    where: { isActive: true },
    include: { academicYear: true }
  });

  if (!activeTerm) return <div className="p-8 text-red-500">Aucun trimestre actif.</div>;

  // Récupérer toutes les notes de l'élève pour le trimestre actif
  const rawGrades = await prisma.grade.findMany({
    where: { studentId: student.id, termId: activeTerm.id },
    include: {
      assignment: { include: { subject: true } }
    },
    orderBy: { assignment: { subject: { name: "asc" } } }
  });

  // Grouper par matière
  const subjectsMap: Record<string, any> = {};
  rawGrades.forEach(g => {
    const subjName = g.assignment.subject.name;
    if (!subjectsMap[subjName]) {
      subjectsMap[subjName] = {
        name: subjName,
        int1: "-", int2: "-", int3: "-", int4: "-",
        dev1: "-", dev2: "-",
        rawForCalc: []
      };
    }
    
    // Assigner à la bonne colonne
    if (g.evaluationName === "Interro 1") subjectsMap[subjName].int1 = g.value;
    else if (g.evaluationName === "Interro 2") subjectsMap[subjName].int2 = g.value;
    else if (g.evaluationName === "Interro 3") subjectsMap[subjName].int3 = g.value;
    else if (g.evaluationName === "Interro 4") subjectsMap[subjName].int4 = g.value;
    else if (g.evaluationName === "Devoir 1") subjectsMap[subjName].dev1 = g.value;
    else if (g.evaluationName === "Devoir 2") subjectsMap[subjName].dev2 = g.value;

    // Ajouter à la liste brute pour le calcul de la moyenne de cette matière
    subjectsMap[subjName].rawForCalc.push({ type: g.type, value: g.value });
  });

  // Calculer la moyenne pour chaque matière
  const formattedSubjects = Object.values(subjectsMap).map(subj => {
    const moyenne = calculerMoyenneMatiere(subj.rawForCalc);
    return {
      name: subj.name,
      int1: subj.int1, int2: subj.int2, int3: subj.int3, int4: subj.int4,
      dev1: subj.dev1, dev2: subj.dev2,
      average: isNaN(moyenne) ? "-" : moyenne
    };
  });

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h1 className="text-3xl font-bold font-outfit text-jp-ink">Mes Notes Détaillées</h1>
        <p className="text-gray-500 mt-1">Consultez le détail de vos évaluations pour {activeTerm.name} ({activeTerm.academicYear.name}).</p>
      </div>

      <StudentNotesClient subjects={formattedSubjects} />
    </div>
  );
}
