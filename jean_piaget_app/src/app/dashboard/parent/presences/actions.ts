"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function submitJustification(attendanceId: string, text: string) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "PARENT") {
    throw new Error("Action non autorisée.");
  }

  if (!text || text.trim() === "") {
    throw new Error("Le motif est requis.");
  }

  const attendance = await prisma.attendance.findUnique({
    where: { id: attendanceId },
    include: { student: { include: { parents: true } } }
  });

  if (!attendance) {
    throw new Error("Absence introuvable.");
  }

  // Vérifier que le parent est bien rattaché à cet élève
  const userId = (session.user as any).id;
  const parentProfile = await prisma.parentProfile.findUnique({ where: { userId } });
  
  const isParent = attendance.student.parents.some(p => p.id === parentProfile?.id);
  if (!isParent) {
    throw new Error("Cet élève n'est pas rattaché à votre compte.");
  }

  await prisma.attendance.update({
    where: { id: attendanceId },
    data: {
      justification: text.trim(),
      justificationStatus: "PENDING"
    }
  });

  revalidatePath("/dashboard/parent/presences");
  return { success: true };
}
