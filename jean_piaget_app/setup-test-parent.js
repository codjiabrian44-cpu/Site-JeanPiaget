import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function setup() {
  const email = "parent44@gmail.com";
  
  // 1. Trouver le user
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.log("Utilisateur non trouvé. Assurez-vous d'avoir créé le compte avec l'email:", email);
    process.exit(1);
  }

  // 2. Créer ou récupérer le ParentProfile
  let parentProfile = await prisma.parentProfile.findUnique({ where: { userId: user.id } });
  if (!parentProfile) {
    parentProfile = await prisma.parentProfile.create({ data: { userId: user.id } });
    console.log("Profil Parent créé.");
  }

  // 3. Récupérer le premier élève dispo (ex: Doe)
  const student = await prisma.studentProfile.findFirst({
    include: { user: true }
  });

  if (student) {
    // Rattacher l'élève au parent
    await prisma.parentProfile.update({
      where: { id: parentProfile.id },
      data: {
        students: {
          connect: { id: student.id }
        }
      }
    });
    console.log(`Élève ${student.user.firstName} rattaché au parent.`);

    // 4. Créer une absence récente pour le test
    const assignment = await prisma.teachingAssignment.findFirst({
      where: { classId: student.classId }
    });

    if (assignment) {
      await prisma.attendance.create({
        data: {
          status: "ABSENT",
          date: new Date(),
          studentId: student.id,
          assignmentId: assignment.id
        }
      });
      console.log("Absence de test créée avec succès !");
    }
  }

  console.log("Setup terminé.");
}

setup().finally(() => prisma.$disconnect());
