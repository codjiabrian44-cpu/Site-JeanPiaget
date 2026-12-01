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
  const teacher = await prisma.teacherProfile.findUnique({ where: { userId } });
  if (!teacher) throw new Error("Profil introuvable.");

  const assignment = await prisma.teachingAssignment.findUnique({ where: { id: assignmentId } });
  if (!assignment || assignment.teacherId !== teacher.id) {
    throw new Error("Cette affectation ne vous appartient pas.");
  }

  return true;
}

export async function getAttendancesByDate(assignmentId: string, dateStr: string) {
  await verifyTeacherAssignment(assignmentId);
  
  // On parse la date en forçant minuit heure locale (ou UTC, l'important est la plage de 24h)
  const startOfDay = new Date(`${dateStr}T00:00:00.000Z`);
  const endOfDay = new Date(`${dateStr}T23:59:59.999Z`);

  const records = await prisma.attendance.findMany({
    where: {
      assignmentId,
      date: {
        gte: startOfDay,
        lte: endOfDay
      }
    }
  });

  // On renvoie un dictionnaire studentId -> status ("PRESENT", "ABSENT", "LATE")
  const statuses: Record<string, string> = {};
  records.forEach(r => {
    statuses[r.studentId] = r.status;
  });

  return statuses;
}

export async function saveAttendances(
  assignmentId: string,
  dateStr: string,
  attendances: { studentId: string; status: "PRESENT" | "ABSENT" | "LATE" }[]
) {
  await verifyTeacherAssignment(assignmentId);

  const startOfDay = new Date(`${dateStr}T00:00:00.000Z`);
  const endOfDay = new Date(`${dateStr}T23:59:59.999Z`);

  // Exécution dans une transaction pour éviter les sauvegardes partielles
  await prisma.$transaction(async (tx) => {
    // 1. Supprimer toutes les présences existantes pour ce jour et ce cours
    await tx.attendance.deleteMany({
      where: {
        assignmentId,
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      }
    });

    // 2. Filtrer uniquement les ABSENTS et RETARDS (on ne stocke pas les présences normales pour économiser la base de données)
    const toInsert = attendances.filter(a => a.status !== "PRESENT");

    // 3. Créer les nouveaux enregistrements
    if (toInsert.length > 0) {
      await tx.attendance.createMany({
        data: toInsert.map(a => ({
          studentId: a.studentId,
          assignmentId,
          date: startOfDay,
          status: a.status
        }))
      });
    }
  });

  revalidatePath("/dashboard/teacher/presences");
  return { success: true };
}
