"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { writeFile } from "fs/promises";
import { join } from "path";
import { v4 as uuidv4 } from "uuid";

export async function uploadArchive(formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "TEACHER") {
    throw new Error("Action non autorisée.");
  }

  const title = formData.get("title") as string;
  const year = formData.get("year") as string;
  const classId = formData.get("classId") as string;
  const subjectId = formData.get("subjectId") as string;
  const file = formData.get("file") as File;

  if (!title || !year || !classId || !subjectId || !file) {
    throw new Error("Tous les champs sont requis.");
  }

  // Vérifier l'extension du fichier (PDF recommandé)
  const isPDF = file.type === "application/pdf" || file.name.endsWith(".pdf");
  if (!isPDF) {
    throw new Error("Seuls les fichiers PDF sont autorisés.");
  }

  // Créer un nom de fichier unique sécurisé
  const fileExt = file.name.split('.').pop();
  const safeFilename = `${uuidv4()}.${fileExt}`;
  const uploadDir = join(process.cwd(), "public", "uploads", "archives");
  const filePath = join(uploadDir, safeFilename);

  // Sauvegarder le fichier physiquement
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  
  try {
    await writeFile(filePath, buffer);
  } catch (error) {
    console.error("Erreur d'écriture de fichier:", error);
    throw new Error("Impossible de sauvegarder le fichier sur le serveur.");
  }

  // Sauvegarder en base de données
  const fileUrl = `/uploads/archives/${safeFilename}`;
  await prisma.archive.create({
    data: {
      title,
      year,
      classId,
      subjectId,
      fileUrl
    }
  });

  revalidatePath("/dashboard/teacher/archives");
  return { success: true };
}

export async function deleteArchive(archiveId: string) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "TEACHER") {
    throw new Error("Action non autorisée.");
  }

  // Suppression logique (dans un cas de prod, on supprimerait aussi le fichier physique)
  await prisma.archive.delete({
    where: { id: archiveId }
  });

  revalidatePath("/dashboard/teacher/archives");
  return { success: true };
}
