"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

async function verifyTeacherAssignment(classId: string, subjectId: string) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "TEACHER") {
    throw new Error("Accès refusé. Vous devez être enseignant.");
  }

  const userId = (session.user as any).id;
  const teacher = await prisma.teacherProfile.findUnique({ where: { userId } });
  if (!teacher) throw new Error("Profil introuvable.");

  const assignment = await prisma.teachingAssignment.findFirst({
    where: { teacherId: teacher.id, classId, subjectId }
  });

  if (!assignment) {
    throw new Error("Cette classe et cette matière ne vous sont pas assignées.");
  }

  return true;
}

export async function addChapter(classId: string, subjectId: string, chapterName: string) {
  await verifyTeacherAssignment(classId, subjectId);

  await prisma.curriculumProgression.create({
    data: {
      classId,
      subjectId,
      chapterName,
      status: "TODO"
    }
  });

  revalidatePath("/dashboard/teacher/programme");
  return { success: true };
}

export async function updateChapterStatus(chapterId: string, classId: string, subjectId: string, status: string) {
  await verifyTeacherAssignment(classId, subjectId);

  await prisma.curriculumProgression.update({
    where: { id: chapterId },
    data: { status }
  });

  revalidatePath("/dashboard/teacher/programme");
  return { success: true };
}

export async function deleteChapter(chapterId: string, classId: string, subjectId: string) {
  await verifyTeacherAssignment(classId, subjectId);

  await prisma.curriculumProgression.delete({
    where: { id: chapterId }
  });

  revalidatePath("/dashboard/teacher/programme");
  return { success: true };
}
