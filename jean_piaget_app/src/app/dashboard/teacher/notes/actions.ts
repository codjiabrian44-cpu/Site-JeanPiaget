"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

async function verifyTeacherAssignment(assignmentId: string) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "TEACHER") {
    throw new Error("Accès refusé. Vous devez être enseignant.");
  }

  const userId = (session.user as any).id;
  const teacher = await prisma.teacherProfile.findUnique({
    where: { userId },
  });

  if (!teacher) throw new Error("Profil professeur introuvable.");

  const assignment = await prisma.teachingAssignment.findUnique({
    where: { id: assignmentId },
  });

  if (!assignment || assignment.teacherId !== teacher.id) {
    throw new Error("Tentative de fraude détectée : Cette affectation ne vous appartient pas.");
  }

  return true;
}

export async function saveGrades(
  assignmentId: string,
  termId: string,
  gradesToSave: { studentId: string; type: string; evaluationName: string; value: number }[]
) {
  // 1. Vérification stricte côté serveur
  await verifyTeacherAssignment(assignmentId);

  // 2. Traitement des notes
  for (const grade of gradesToSave) {
    // Validation des données
    if (grade.value < 0 || grade.value > 20) {
      throw new Error(`La note de ${grade.value} est invalide. Elle doit être entre 0 et 20.`);
    }

    // Upsert logique : on cherche s'il existe déjà une note pour cet élève, cette affectation, ce trimestre et ce nom d'évaluation.
    const existing = await prisma.grade.findFirst({
      where: {
        studentId: grade.studentId,
        assignmentId: assignmentId,
        termId: termId,
        evaluationName: grade.evaluationName,
      },
    });

    if (existing) {
      await prisma.grade.update({
        where: { id: existing.id },
        data: { value: grade.value, type: grade.type },
      });
    } else {
      await prisma.grade.create({
        data: {
          studentId: grade.studentId,
          assignmentId: assignmentId,
          termId: termId,
          evaluationName: grade.evaluationName,
          type: grade.type,
          value: grade.value,
        },
      });
    }
  }

  revalidatePath("/dashboard/teacher/notes");
  return { success: true };
}
