"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function approveJustification(attendanceId: string) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "ADMIN") {
    throw new Error("Action non autorisée.");
  }

  await prisma.attendance.update({
    where: { id: attendanceId },
    data: {
      status: "EXCUSED",
      justificationStatus: "APPROVED"
    }
  });

  revalidatePath("/dashboard/admin/absences");
  return { success: true };
}

export async function rejectJustification(attendanceId: string) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "ADMIN") {
    throw new Error("Action non autorisée.");
  }

  await prisma.attendance.update({
    where: { id: attendanceId },
    data: {
      justificationStatus: "REJECTED"
    }
  });

  revalidatePath("/dashboard/admin/absences");
  return { success: true };
}
