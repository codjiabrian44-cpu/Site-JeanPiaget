import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Nettoyage pour la production en cours...');

  // 1. Supprimer toutes les données "vivantes" (Notes, Présences, Comportements, etc.)
  console.log('- Suppression des notes et bulletins...');
  await prisma.grade.deleteMany();
  console.log('- Suppression des présences...');
  await prisma.attendance.deleteMany();
  console.log('- Suppression des signalements disciplinaires...');
  await prisma.disciplineRecord.deleteMany();
  console.log('- Suppression du cahier de texte (progression)...');
  await prisma.curriculumProgression.deleteMany();
  console.log('- Suppression des archives...');
  await prisma.archive.deleteMany();
  console.log('- Suppression des affectations des professeurs...');
  await prisma.teachingAssignment.deleteMany();
  
  // 2. Supprimer les profils de test
  console.log('- Suppression des profils élèves, professeurs et parents...');
  await prisma.studentProfile.deleteMany();
  await prisma.teacherProfile.deleteMany();
  await prisma.parentProfile.deleteMany();

  // 3. Supprimer tous les utilisateurs (comptes de connexion) SAUF l'admin
  console.log('- Suppression des comptes utilisateurs (sauf Admin)...');
  await prisma.user.deleteMany({
    where: {
      role: {
        not: 'ADMIN'
      }
    }
  });

  // 4. Modifier le mot de passe de l'admin (Mettez le mot de passe de votre choix)
  const nouveauMotDePasse = "DirecteurJP2026!"; // <-- CHANGEZ CECI AVANT DE LANCER LE SCRIPT
  const hashedPw = await bcrypt.hash(nouveauMotDePasse, 10);
  
  await prisma.user.updateMany({
    where: { role: 'ADMIN' },
    data: { password: hashedPw }
  });

  console.log('✅ Nettoyage terminé !');
  console.log('Tous les comptes de test (élèves, profs, parents) ont été supprimés.');
  console.log(`Le mot de passe Admin a été remplacé par : ${nouveauMotDePasse}`);
  console.log('Le référentiel (Classes, Niveaux, Séries, Matières, Trimestres, Coefficients) a été conservé intact pour la rentrée.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
