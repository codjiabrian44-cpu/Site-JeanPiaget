import nodemailer from "nodemailer";

export async function sendPasswordResetEmail(email: string, resetToken: string) {
  // En production, utiliser les vrais identifiants SMTP (ex: SendGrid, Resend, Amazon SES)
  // définis dans les variables d'environnement.
  // Pour le test et le développement, nous utilisons les identifiants Ethereal s'ils ne sont pas définis.
  
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.ethereal.email",
    port: parseInt(process.env.SMTP_PORT || "587"),
    auth: {
      user: process.env.SMTP_USER || "fake-user@ethereal.email", // Remplacez par votre vrai user en prod
      pass: process.env.SMTP_PASS || "fake-password", // Remplacez par votre vrai password en prod
    },
  });

  const appUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const resetLink = `${appUrl}/reset-password?token=${resetToken}`;

  const mailOptions = {
    from: '"Portail Jean Piaget" <noreply@jeanpiaget.bj>',
    to: email,
    subject: "Réinitialisation de votre mot de passe",
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px;">
        <h2 style="color: #1e3a8a;">Réinitialisation de mot de passe</h2>
        <p>Bonjour,</p>
        <p>Vous avez demandé la réinitialisation de votre mot de passe pour votre compte sur le Portail Jean Piaget.</p>
        <p>Veuillez cliquer sur le bouton ci-dessous pour choisir un nouveau mot de passe. Ce lien est valide pendant 1 heure.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetLink}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
            Réinitialiser mon mot de passe
          </a>
        </div>
        <p style="font-size: 12px; color: #6b7280;">Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet e-mail en toute sécurité.</p>
      </div>
    `,
  };

  try {
    // Si on est en développement sans configuration SMTP, on va "simuler" l'envoi
    if (!process.env.SMTP_USER) {
      console.log("----------------------------------------------------------");
      console.log("SIMULATION D'ENVOI D'EMAIL (Pas de configuration SMTP)");
      console.log(`À: ${email}`);
      console.log(`Lien de réinitialisation: ${resetLink}`);
      console.log("----------------------------------------------------------");
      return { success: true, simulated: true };
    }

    const info = await transporter.sendMail(mailOptions);
    console.log("Email envoyé: " + info.messageId);
    return { success: true };
  } catch (error) {
    console.error("Erreur lors de l'envoi de l'e-mail:", error);
    throw new Error("Impossible d'envoyer l'e-mail de réinitialisation.");
  }
}
