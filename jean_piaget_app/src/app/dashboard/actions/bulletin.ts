"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { 
  calculerMoyenneMatiere, 
  calculerMoyenneGenerale, 
  determinerMention, 
  calculerRangClasse 
} from "@/lib/notes-calcul";

export async function getBulletinData(studentId: string, termId: string) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) throw new Error("Non authentifié");

  const userId = (session.user as any).id;
  const role = (session.user as any).role;

  // 1. VÉRIFICATION DES DROITS (Sécurité stricte)
  const student = await prisma.studentProfile.findUnique({
    where: { id: studentId },
    include: {
      user: true,
      class: { include: { level: true, track: true } },
      parents: true
    }
  });

  if (!student) throw new Error("Élève introuvable");

  let isAuthorized = false;
  if (role === "ADMIN") {
    isAuthorized = true;
  } else if (role === "STUDENT" && student.userId === userId) {
    isAuthorized = true;
  } else if (role === "PARENT") {
    // Vérifier si le parent est lié à cet élève
    const isParent = student.parents.some(p => p.userId === userId);
    if (isParent) isAuthorized = true;
  }

  if (!isAuthorized) {
    throw new Error("Accès refusé : vous n'avez pas l'autorisation de consulter ce bulletin.");
  }

  // 2. RÉCUPÉRATION DES DONNÉES DU TRIMESTRE
  const term = await prisma.academicTerm.findUnique({
    where: { id: termId },
    include: { academicYear: true }
  });
  if (!term) throw new Error("Trimestre introuvable");

  // 3. RÉCUPÉRATION DES NOTES ET CALCULS
  // a. Notes de l'élève
  const studentGrades = await prisma.grade.findMany({
    where: { studentId: studentId, termId: termId },
    include: {
      assignment: {
        include: { 
          subject: { 
            include: { 
              coefficients: { 
                where: { levelId: student.class.levelId, trackId: student.class.trackId || null } 
              } 
            } 
          }
        }
      }
    }
  });

  // b. Notes de toute la classe pour les moyennes de classe
  const classGrades = await prisma.grade.findMany({
    where: { termId: termId, assignment: { classId: student.classId } },
    include: { assignment: { include: { subject: true } } }
  });

  // 4. CONSTRUCTION DU TABLEAU DES MATIÈRES
  const subjectsMap = new Map();
  
  // Grouper les notes de l'élève par affectation (matière)
  for (const g of studentGrades) {
    if (!subjectsMap.has(g.assignmentId)) {
      const coeff = g.assignment.subject.coefficients[0]?.value;
      if (coeff === undefined) throw new Error(`Coefficient manquant pour la matière ${g.assignment.subject.name}. Veuillez le configurer dans l'administration.`);
      
      subjectsMap.set(g.assignmentId, {
        subjectName: g.assignment.subject.name,
        coefficient: coeff,
        notes: [],
        classNotes: []
      });
    }
    subjectsMap.get(g.assignmentId).notes.push(g);
  }

  // Grouper les notes de la classe par affectation pour faire la moyenne de classe
  for (const g of classGrades) {
    if (subjectsMap.has(g.assignmentId)) {
      subjectsMap.get(g.assignmentId).classNotes.push(g);
    }
  }

  const matieresResult: any[] = [];
  const pourMoyenneGenerale: any[] = [];

  for (const [_, data] of Array.from(subjectsMap.entries())) {
    const moyenneEleve = calculerMoyenneMatiere(data.notes);
    
    // Moyenne de la classe (moyenne des moyennes de chaque élève)
    const classStudentGroups = new Map();
    for (const cn of data.classNotes) {
      if (!classStudentGroups.has(cn.studentId)) classStudentGroups.set(cn.studentId, []);
      classStudentGroups.get(cn.studentId).push(cn);
    }
    
    let sumMoyennesClasse = 0;
    let countEleves = 0;
    for (const [_, cNotes] of Array.from(classStudentGroups.entries())) {
      const moy = calculerMoyenneMatiere(cNotes as any);
      if (!isNaN(moy)) {
        sumMoyennesClasse += moy;
        countEleves++;
      }
    }
    const moyenneClasse = countEleves > 0 ? Math.round((sumMoyennesClasse / countEleves) * 100) / 100 : NaN;

    // Appréciation automatique simple
    let appreciation = "";
    if (isNaN(moyenneEleve)) appreciation = "N/A";
    else if (moyenneEleve >= 16) appreciation = "Excellent travail.";
    else if (moyenneEleve >= 14) appreciation = "Très bons résultats.";
    else if (moyenneEleve >= 12) appreciation = "Bon trimestre, continuez.";
    else if (moyenneEleve >= 10) appreciation = "Résultats justes, des efforts à fournir.";
    else appreciation = "Résultats insuffisants, il faut se ressaisir.";

    if (!isNaN(moyenneEleve)) {
      pourMoyenneGenerale.push({ 
        matiere: data.subjectName, 
        moyenne: moyenneEleve, 
        coefficient: data.coefficient 
      });
    }

    matieresResult.push({
      nom: data.subjectName,
      coefficient: data.coefficient,
      moyenneEleve: isNaN(moyenneEleve) ? "N/A" : moyenneEleve.toFixed(2),
      moyenneClasse: isNaN(moyenneClasse) ? "N/A" : moyenneClasse.toFixed(2),
      appreciation
    });
  }

  // 5. CALCUL MOYENNE GÉNÉRALE ET MENTION
  const moyenneGenerale = calculerMoyenneGenerale(pourMoyenneGenerale);
  const mention = determinerMention(moyenneGenerale);

  // 6. CALCUL RANG ET EFFECTIF
  const { rang, effectif } = await calculerRangClasse(studentId, student.classId, termId);

  return {
    header: {
      studentName: `${student.user.firstName} ${student.user.lastName}`,
      className: student.class.name + (student.class.track ? ` (Série ${student.class.track.name})` : ""),
      termName: term.name,
      yearName: term.academicYear.name,
    },
    matieres: matieresResult.sort((a, b) => a.nom.localeCompare(b.nom)),
    footer: {
      moyenneGenerale: isNaN(moyenneGenerale) ? "N/A" : moyenneGenerale.toFixed(2),
      mention,
      rang,
      effectif
    }
  };
}
