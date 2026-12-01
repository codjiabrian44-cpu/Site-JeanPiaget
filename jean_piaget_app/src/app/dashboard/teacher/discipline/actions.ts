"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function addDisciplineRecord(
  studentId: string,
  subjectId: string,
  type: string,
  description: string
) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "TEACHER") {
    throw new Error("Accès refusé. Vous devez être enseignant.");
  }

  const userId = (session.user as any).id;
  const teacher = await prisma.teacherProfile.findUnique({ where: { userId } });
  if (!teacher) throw new Error("Profil introuvable.");

  // Validation
  if (!studentId || !subjectId || !type || !description.trim()) {
    throw new Error("Tous les champs sont requis.");
  }

  await prisma.disciplineRecord.create({
    data: {
      type,
      description,
      studentId,
      teacherId: teacher.id,
      subjectId
    }
  });

  revalidatePath("/dashboard/teacher/discipline");
  return { success: true };
}
