"use server";

import prisma from "@/lib/prisma";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { sendPasswordResetEmail } from "@/lib/mail";

export async function requestPasswordReset(email: string) {
  if (!email) throw new Error("Adresse e-mail requise.");

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (!user) {
    // Pour des raisons de sécurité (évite l'énumération), on ne dit pas que l'email n'existe pas.
    // On simule un succès.
    return { success: true };
  }

  // Générer un token unique de 64 caractères
  const resetToken = crypto.randomBytes(32).toString("hex");
  const expires = new Date();
  expires.setHours(expires.getHours() + 1); // Valide 1 heure

  // Invalider les anciens tokens de l'utilisateur
  await prisma.passwordResetToken.deleteMany({
    where: { userId: user.id },
  });

  // Sauvegarder le nouveau token
  await prisma.passwordResetToken.create({
    data: {
      token: resetToken,
      expires,
      userId: user.id,
    },
  });

  // Envoyer l'email
  await sendPasswordResetEmail(user.email, resetToken);

  return { success: true };
}

export async function resetPassword(password: string, token: string) {
  if (!password || !token) throw new Error("Données manquantes.");

  // 1. Trouver le token
  const resetRecord = await prisma.passwordResetToken.findUnique({
    where: { token },
  });

  if (!resetRecord) {
    throw new Error("Token invalide ou introuvable.");
  }

  // 2. Vérifier l'expiration
  if (resetRecord.expires < new Date()) {
    await prisma.passwordResetToken.delete({ where: { id: resetRecord.id } });
    throw new Error("Le lien de réinitialisation a expiré. Veuillez refaire une demande.");
  }

  // 3. Hasher le nouveau mot de passe
  const hashedPassword = await bcrypt.hash(password, 10);

  // 4. Mettre à jour l'utilisateur
  await prisma.user.update({
    where: { id: resetRecord.userId },
    data: { password: hashedPassword },
  });

  // 5. Supprimer le token utilisé
  await prisma.passwordResetToken.delete({
    where: { id: resetRecord.id },
  });

  return { success: true };
}
