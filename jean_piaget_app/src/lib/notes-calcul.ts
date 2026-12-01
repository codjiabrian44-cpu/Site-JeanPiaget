import prisma from "./prisma";

// ============================================================================
// CONFIGURATIONS GÉNÉRALES
// ============================================================================

// Barème configurable pour déterminer la mention selon la moyenne générale.
// L'algorithme lit de haut en bas, la première condition validée s'applique.
export const BAREME_MENTIONS = [
  { min: 16, nom: "Très Bien" },
  { min: 14, nom: "Bien" },
  { min: 12, nom: "Assez Bien" },
  { min: 10, nom: "Passable" },
  { min: 0,  nom: "Insuffisant" }
];

// ============================================================================
// FONCTIONS DE CALCUL (PURES)
// ============================================================================

/**
 * 1. Calcule la moyenne d'une matière selon la nouvelle formule:
 * Moyenne = (Moyenne(4 Interrogations) + Devoir 1 + Devoir 2) / 3
 * Tolérance: Si certains devoirs manquent, le diviseur s'ajuste (1 + nombre de devoirs présents).
 * Si seules des interros sont présentes, elles comptent à 100%.
 */
export function calculerMoyenneMatiere(notes: { type: string; value: number }[]): number {
  if (notes.length === 0) return NaN;

  const notesInterros = notes.filter(n => n.type === "INTERROGATION");
  const notesDevoirs = notes.filter(n => n.type === "DEVOIR");

  let moyenneInterros = 0;
  if (notesInterros.length > 0) {
    moyenneInterros = notesInterros.reduce((acc, curr) => acc + curr.value, 0) / notesInterros.length;
  }

  let sommeDevoirs = 0;
  if (notesDevoirs.length > 0) {
    sommeDevoirs = notesDevoirs.reduce((acc, curr) => acc + curr.value, 0);
  }

  // Cas normal : l'élève a des interros et des devoirs
  if (notesInterros.length > 0 && notesDevoirs.length > 0) {
    const moyennePonderee = (moyenneInterros + sommeDevoirs) / (1 + notesDevoirs.length);
    return Math.round(moyennePonderee * 100) / 100;
  }

  // Cas particuliers :
  if (notesInterros.length > 0) return Math.round(moyenneInterros * 100) / 100;
  if (notesDevoirs.length > 0) return Math.round((sommeDevoirs / notesDevoirs.length) * 100) / 100;

  return NaN;
}

/**
 * 2. Calcule la moyenne générale pondérée par les coefficients des matières.
 * Formule: Somme(Moyenne_Matiere * Coeff) / Somme(Coeff)
 */
export function calculerMoyenneGenerale(
  moyennesParMatiere: { matiere: string; moyenne: number; coefficient: number }[]
): number {
  let sommeNotesCoeff = 0;
  let sommeCoeffs = 0;

  for (const m of moyennesParMatiere) {
    if (!isNaN(m.moyenne)) { // On ignore les matières dans lesquelles l'élève n'a eu aucune note
      sommeNotesCoeff += m.moyenne * m.coefficient;
      sommeCoeffs += m.coefficient;
    }
  }

  if (sommeCoeffs === 0) return NaN;
  
  // Arrondi mathématique standard à 2 décimales (ex: 14.567 -> 14.57)
  return Math.round((sommeNotesCoeff / sommeCoeffs) * 100) / 100;
}

/**
 * 3. Détermine la mention à partir de la moyenne générale.
 */
export function determinerMention(moyenneGenerale: number): string {
  if (isNaN(moyenneGenerale)) return "-";
  
  for (const bareme of BAREME_MENTIONS) {
    if (moyenneGenerale >= bareme.min) {
      return bareme.nom;
    }
  }
  return "Insuffisant";
}

// ============================================================================
// FONCTIONS DE BASE DE DONNÉES (PRISMA)
// ============================================================================

/**
 * 4. Calcule le rang d'un élève dans sa classe.
 * Logique stricte des ex æquo : 
 * (16/20 => Rang 1), (16/20 => Rang 1), (14/20 => Rang 3).
 */
export async function calculerRangClasse(
  eleveId: string, 
  classeId: string, 
  termId: string
): Promise<{ rang: number; effectif: number }> {
  
  // 1. Récupération de la classe et de l'effectif total
  const classe = await prisma.class.findUnique({
    where: { id: classeId },
    include: { students: true }
  });

  if (!classe) throw new Error("Classe introuvable");
  const effectif = classe.students.length;
  if (effectif === 0) return { rang: 0, effectif: 0 };

  // 2. On récupère TOUTES les notes du trimestre pour cette classe, avec les coefficients reliés
  const grades = await prisma.grade.findMany({
    where: {
      termId: termId,
      assignment: { classId: classeId }
    },
    include: {
      assignment: {
        include: { 
          subject: { 
            include: { 
              coefficients: { 
                where: { levelId: classe.levelId, trackId: classe.trackId } 
              } 
            } 
          } 
        }
      }
    }
  });

  // 3. Calcul de la moyenne de chaque élève de la classe
  const moyennesEleves = new Map<string, number>();

  for (const student of classe.students) {
    const studentGrades = grades.filter(g => g.studentId === student.id);
    
    // Grouper les notes par affectation (donc par matière)
    const assignmentsMap = new Map<string, typeof studentGrades>();
    for (const g of studentGrades) {
      if (!assignmentsMap.has(g.assignmentId)) assignmentsMap.set(g.assignmentId, []);
      assignmentsMap.get(g.assignmentId)!.push(g);
    }

    const statsMatiere = [];
    for (const [assignmentId, notes] of Array.from(assignmentsMap.entries())) {
      const subject = notes[0].assignment.subject;
      const coeffRecord = subject.coefficients[0];
      if (!coeffRecord) throw new Error(`Coefficient manquant pour la matière ${subject.name}. Veuillez le configurer dans l'administration.`);
      const coefficient = coeffRecord.value;
      
      const moyenne = calculerMoyenneMatiere(notes);
      if (!isNaN(moyenne)) {
        statsMatiere.push({ matiere: subject.name, moyenne, coefficient });
      }
    }

    const moyenneGenerale = calculerMoyenneGenerale(statsMatiere);
    moyennesEleves.set(student.id, moyenneGenerale);
  }

  // 4. Classement et gestion des ex æquo
  // On filtre ceux qui n'ont aucune note (NaN), on trie par note décroissante
  const moyennesTriees = Array.from(moyennesEleves.entries())
    .filter(([_, moy]) => !isNaN(moy))
    .sort((a, b) => b[1] - a[1]);

  let rangActuel = 1;
  let rankForTarget = 0;
  
  for (let i = 0; i < moyennesTriees.length; i++) {
    // Si la moyenne est inférieure à celle du précédent, le rang saute au vrai index (ex: i=2 -> rang 3)
    if (i > 0 && moyennesTriees[i][1] < moyennesTriees[i-1][1]) {
      rangActuel = i + 1;
    }
    
    // Si c'est notre élève, on garde son rang
    if (moyennesTriees[i][0] === eleveId) {
      rankForTarget = rangActuel;
      break; // On a trouvé l'élève, on peut s'arrêter
    }
  }

  // Si l'élève ciblé n'a aucune note, rankForTarget reste 0 (Non Classé).
  return { rang: rankForTarget, effectif };
}
