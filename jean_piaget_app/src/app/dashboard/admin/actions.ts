"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

async function checkAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "ADMIN") {
    throw new Error("Accès non autorisé.");
  }
}

// --- CLASSES ---

export async function createClass(data: { name: string; levelId: string; trackId?: string | null }) {
  await checkAdmin();
  if (!data.name || !data.levelId) throw new Error("Nom et Niveau obligatoires.");
  
  await prisma.class.create({
    data: {
      name: data.name,
      levelId: data.levelId,
      trackId: data.trackId || null,
    },
  });
  revalidatePath("/dashboard/admin");
}

export async function deleteClass(id: string) {
  await checkAdmin();
  
  // Vérification des dépendances
  const studentsCount = await prisma.studentProfile.count({ where: { classId: id } });
  if (studentsCount > 0) throw new Error(`Impossible de supprimer la classe : ${studentsCount} élève(s) y sont inscrits.`);
  
  const assignmentsCount = await prisma.teachingAssignment.count({ where: { classId: id } });
  if (assignmentsCount > 0) throw new Error(`Impossible de supprimer la classe : ${assignmentsCount} affectation(s) professeur(s) liées.`);

  await prisma.class.delete({ where: { id } });
  revalidatePath("/dashboard/admin");
}

// --- MATIERES ET COEFFICIENTS ---

export async function createSubject(name: string) {
  await checkAdmin();
  if (!name.trim()) throw new Error("Nom de matière obligatoire.");
  
  await prisma.subject.create({
    data: { name: name.trim() },
  });
  revalidatePath("/dashboard/admin");
}

export async function setCoefficient(subjectId: string, levelId: string, trackId: string | null, value: number) {
  await checkAdmin();
  if (value < 0) throw new Error("Le coefficient doit être positif.");

  // Recherche existante
  const existing = await prisma.coefficient.findFirst({
    where: {
      subjectId,
      levelId,
      trackId: trackId || null,
    },
  });

  if (existing) {
    await prisma.coefficient.update({
      where: { id: existing.id },
      data: { value },
    });
  } else {
    await prisma.coefficient.create({
      data: {
        subjectId,
        levelId,
        trackId: trackId || null,
        value,
      },
    });
  }
  revalidatePath("/dashboard/admin");
}

export async function deleteCoefficient(subjectId: string, levelId: string, trackId: string | null) {
  await checkAdmin();
  const existing = await prisma.coefficient.findFirst({
    where: { subjectId, levelId, trackId: trackId || null },
  });

  if (existing) {
    await prisma.coefficient.delete({ where: { id: existing.id } });
  }
  revalidatePath("/dashboard/admin");
}

// --- PROFESSEURS ET AFFECTATIONS ---

export async function createAssignment(teacherId: string, subjectId: string, classId: string) {
  await checkAdmin();
  
  const existing = await prisma.teachingAssignment.findUnique({
    where: {
      subjectId_classId: {
        subjectId,
        classId
      }
    }
  });

  if (existing) {
    throw new Error("Cette classe a déjà un professeur pour cette matière.");
  }

  await prisma.teachingAssignment.create({
    data: {
      teacherId,
      subjectId,
      classId,
    },
  });
  revalidatePath("/dashboard/admin");
}

export async function deleteAssignment(id: string) {
  await checkAdmin();
  
  // Vérification des dépendances : des notes ont-elles déjà été saisies ?
  const gradesCount = await prisma.grade.count({ where: { assignmentId: id } });
  if (gradesCount > 0) throw new Error(`Impossible de supprimer l'affectation : ${gradesCount} note(s) ont déjà été saisies par ce professeur.`);

  await prisma.teachingAssignment.delete({ where: { id } });
  revalidatePath("/dashboard/admin");
}

// --- TRIMESTRE ---

export async function closeCurrentTerm() {
  await checkAdmin();

  const activeTerm = await prisma.academicTerm.findFirst({
    where: { isActive: true },
    include: { academicYear: true }
  });

  if (!activeTerm) throw new Error("Aucun trimestre actif trouvé.");

  // Désactiver le trimestre actuel
  await prisma.academicTerm.update({
    where: { id: activeTerm.id },
    data: { isActive: false }
  });

  // Chercher le trimestre suivant dans la même année scolaire
  // (En se basant sur le nom, ex: "1er Trimestre" -> "2e Trimestre")
  const nextTerm = await prisma.academicTerm.findFirst({
    where: {
      academicYearId: activeTerm.academicYearId,
      name: { gt: activeTerm.name }
    },
    orderBy: { name: "asc" }
  });

  if (nextTerm) {
    await prisma.academicTerm.update({
      where: { id: nextTerm.id },
      data: { isActive: true }
    });
  }

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/teacher/notes");
  revalidatePath("/dashboard/student");
  return { success: true, nextTermActivated: !!nextTerm };
}
