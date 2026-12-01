"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

async function verifyAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "ADMIN") {
    throw new Error("Accès refusé. Administrateur requis.");
  }
}

export async function createUser(data: any) {
  await verifyAdmin();

  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new Error("Cet email est déjà utilisé.");

  const hashedPassword = await bcrypt.hash(data.password, 10);

  // Utilisation d'une transaction pour créer le profil rattaché
  await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: hashedPassword,
        role: data.role,
      }
    });

    if (data.role === "STUDENT") {
      await tx.studentProfile.create({
        data: { userId: user.id, classId: data.classId }
      });
    } else if (data.role === "TEACHER") {
      await tx.teacherProfile.create({
        data: { userId: user.id }
      });
    } else if (data.role === "PARENT") {
      await tx.parentProfile.create({
        data: { 
          userId: user.id,
          students: (data.studentIds && data.studentIds.length > 0) 
            ? { connect: data.studentIds.map((id: string) => ({ id })) } 
            : undefined
        }
      });
    }
  });

  revalidatePath("/dashboard/admin/users");
  return { success: true };
}

export async function deleteUser(userId: string) {
  await verifyAdmin();

  await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error("Utilisateur introuvable");
    if (user.role === "ADMIN") throw new Error("Impossible de supprimer un administrateur");

    // Supprimer les profils rattachés
    if (user.role === "STUDENT") await tx.studentProfile.deleteMany({ where: { userId } });
    if (user.role === "TEACHER") await tx.teacherProfile.deleteMany({ where: { userId } });
    if (user.role === "PARENT") await tx.parentProfile.deleteMany({ where: { userId } });

    await tx.user.delete({ where: { id: userId } });
  });

  revalidatePath("/dashboard/admin/users");
  return { success: true };
}

export async function updateParentStudents(userId: string, studentIds: string[]) {
  await verifyAdmin();

  const user = await prisma.user.findUnique({ 
    where: { id: userId }, 
    include: { parentProfile: true } 
  });
  
  if (!user || user.role !== "PARENT" || !user.parentProfile) {
    throw new Error("Compte Parent introuvable.");
  }

  await prisma.parentProfile.update({
    where: { id: user.parentProfile.id },
    data: {
      students: {
        set: studentIds.map(id => ({ id })) // Remplace la liste par la nouvelle sélection
      }
    }
  });

  revalidatePath("/dashboard/admin/users");
  return { success: true };
}
