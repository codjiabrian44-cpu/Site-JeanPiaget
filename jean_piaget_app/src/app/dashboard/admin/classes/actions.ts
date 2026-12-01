"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

// Vérification stricte des droits ADMIN côté serveur
async function verifyAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "ADMIN") {
    throw new Error("Action non autorisée. Droits administrateur requis.");
  }
}

export async function createClass(data: { levelId: string; name: string; trackId?: string }) {
  await verifyAdmin();

  if (!data.levelId || !data.name) {
    throw new Error("Veuillez fournir un nom et sélectionner un niveau.");
  }

  // Vérifier si le niveau est un niveau lycée pour exiger une série
  const level = await prisma.level.findUnique({ where: { id: data.levelId } });
  if (!level) throw new Error("Niveau invalide.");

  if (level.cycle === "LYCEE" && !data.trackId) {
    throw new Error("Une série est requise pour une classe de lycée.");
  }

  // Vérifier que la classe n'existe pas déjà
  const existingClass = await prisma.class.findFirst({
    where: { 
      name: data.name, 
      levelId: data.levelId,
      trackId: data.trackId || null 
    }
  });

  if (existingClass) {
    throw new Error("Une classe portant ce nom existe déjà pour ce niveau.");
  }

  await prisma.class.create({
    data: {
      name: data.name,
      levelId: data.levelId,
      trackId: level.cycle === "LYCEE" ? data.trackId : null,
    }
  });

  revalidatePath("/dashboard/admin/classes");
  return { success: true };
}

export async function createSubject(name: string) {
  await verifyAdmin();

  if (!name.trim()) {
    throw new Error("Le nom de la matière est requis.");
  }

  const existingSubject = await prisma.subject.findFirst({
    where: { name: { equals: name.trim() /*, mode: 'insensitive' Prisma sqlite doesn't support mode insensitive directly in findFirst without careful casing, but findFirst with exact is okay */ } }
  });

  if (existingSubject) {
    throw new Error("Cette matière existe déjà.");
  }

  await prisma.subject.create({
    data: { name: name.trim() }
  });

  revalidatePath("/dashboard/admin/classes");
  return { success: true };
}

export async function createTrack(name: string) {
  await verifyAdmin();

  if (!name.trim()) {
    throw new Error("Le nom de la série est requis.");
  }

  const existingTrack = await prisma.track.findFirst({
    where: { name: name.trim() }
  });

  if (existingTrack) {
    throw new Error("Cette série existe déjà.");
  }

  await prisma.track.create({
    data: { name: name.trim() }
  });

  revalidatePath("/dashboard/admin/classes");
  return { success: true };
}

