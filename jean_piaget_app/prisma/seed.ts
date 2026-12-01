import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Début du seed...');

  // 1. Nettoyage (optionnel si on veut relancer le script)
  // On supprime dans l'ordre inverse des dépendances
  await prisma.grade.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.teachingAssignment.deleteMany();
  await prisma.coefficient.deleteMany();
  await prisma.academicTerm.deleteMany();
  await prisma.academicYear.deleteMany();
  await prisma.curriculumProgression.deleteMany();
  await prisma.archive.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.teacherProfile.deleteMany();
  await prisma.parentProfile.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.class.deleteMany();
  await prisma.track.deleteMany();
  await prisma.level.deleteMany();
  await prisma.user.deleteMany();

  // 2. Année et Trimestre
  const year = await prisma.academicYear.create({
    data: { name: '2025-2026', isActive: true }
  });
  const term1 = await prisma.academicTerm.create({
    data: { name: '1er Trimestre', isActive: true, academicYearId: year.id }
  });

  // 3. Niveaux et Séries
  const niveau6e = await prisma.level.create({ data: { name: '6e', cycle: 'COLLEGE' } });
  const niveau5e = await prisma.level.create({ data: { name: '5e', cycle: 'COLLEGE' } });
  const niveau4e = await prisma.level.create({ data: { name: '4e', cycle: 'COLLEGE' } });
  const niveau3e = await prisma.level.create({ data: { name: '3e', cycle: 'COLLEGE' } });
  const niveau2nde = await prisma.level.create({ data: { name: '2nde', cycle: 'LYCEE' } });
  const niveau1ere = await prisma.level.create({ data: { name: '1ere', cycle: 'LYCEE' } });
  const niveauTle = await prisma.level.create({ data: { name: 'Tle', cycle: 'LYCEE' } });
  
  const serieD = await prisma.track.create({ data: { name: 'D' } });

  // 4. Classes
  const class6eA = await prisma.class.create({ data: { name: '6e A', levelId: niveau6e.id } });
  const class6eB = await prisma.class.create({ data: { name: '6e B', levelId: niveau6e.id } });
  const class5eA = await prisma.class.create({ data: { name: '5e A', levelId: niveau5e.id } });
  const class5eB = await prisma.class.create({ data: { name: '5e B', levelId: niveau5e.id } });
  const class4eA = await prisma.class.create({ data: { name: '4e A', levelId: niveau4e.id } });
  const class3eA = await prisma.class.create({ data: { name: '3e A', levelId: niveau3e.id } });
  const classTleD = await prisma.class.create({ data: { name: 'Tle D1', levelId: niveauTle.id, trackId: serieD.id } });

  // 5. Matières
  const subjects = {
    maths: await prisma.subject.create({ data: { name: 'Mathématiques' } }),
    fr: await prisma.subject.create({ data: { name: 'Français' } }),
    ang: await prisma.subject.create({ data: { name: 'Anglais' } }),
    svt: await prisma.subject.create({ data: { name: 'SVT' } }),
    pc: await prisma.subject.create({ data: { name: 'Physique-Chimie' } }),
    hg: await prisma.subject.create({ data: { name: 'Histoire-Géo' } }),
    eps: await prisma.subject.create({ data: { name: 'EPS' } }),
    philo: await prisma.subject.create({ data: { name: 'Philosophie' } }),
  };

  // 6. Coefficients
  const collegeLevels = [niveau6e.id, niveau5e.id, niveau4e.id, niveau3e.id];
  for (const levelId of collegeLevels) {
    await prisma.coefficient.createMany({
      data: [
        { subjectId: subjects.maths.id, levelId, value: 3 },
        { subjectId: subjects.eps.id, levelId, value: 1 },
        { subjectId: subjects.fr.id, levelId, value: 2 },
        { subjectId: subjects.ang.id, levelId, value: 2 },
        { subjectId: subjects.svt.id, levelId, value: 2 },
        { subjectId: subjects.pc.id, levelId, value: 2 },
        { subjectId: subjects.hg.id, levelId, value: 2 },
      ]
    });
  }

  // [COEFFICIENTS SÉRIE À CONFIRMER AVEC L'ÉQUIPE PÉDAGOGIQUE]
  // Série D standard (exemple de valeurs typiques)
  await prisma.coefficient.createMany({
    data: [
      { subjectId: subjects.maths.id, levelId: niveauTle.id, trackId: serieD.id, value: 4 },
      { subjectId: subjects.pc.id, levelId: niveauTle.id, trackId: serieD.id, value: 4 },
      { subjectId: subjects.svt.id, levelId: niveauTle.id, trackId: serieD.id, value: 4 },
      { subjectId: subjects.fr.id, levelId: niveauTle.id, trackId: serieD.id, value: 2 },
      { subjectId: subjects.philo.id, levelId: niveauTle.id, trackId: serieD.id, value: 2 },
      { subjectId: subjects.ang.id, levelId: niveauTle.id, trackId: serieD.id, value: 2 },
      { subjectId: subjects.hg.id, levelId: niveauTle.id, trackId: serieD.id, value: 2 },
      { subjectId: subjects.eps.id, levelId: niveauTle.id, trackId: serieD.id, value: 1 },
    ]
  });

  // 7. Users & Professeurs
  const hashedPw = await bcrypt.hash('password123', 10);
  
  await prisma.user.create({
    data: { firstName: 'Admin', lastName: 'Principal', email: 'admin@jeanpiaget.bj', password: hashedPw, role: 'ADMIN' }
  });

  const profMathsUser = await prisma.user.create({
    data: { firstName: 'Jean', lastName: 'Mathieu', email: 'prof.maths@jeanpiaget.bj', password: hashedPw, role: 'TEACHER' }
  });
  const profMaths = await prisma.teacherProfile.create({ data: { userId: profMathsUser.id } });

  const profLettresUser = await prisma.user.create({
    data: { firstName: 'Marie', lastName: 'Curie', email: 'prof.lettres@jeanpiaget.bj', password: hashedPw, role: 'TEACHER' }
  });
  const profLettres = await prisma.teacherProfile.create({ data: { userId: profLettresUser.id } });

  const profSciencesUser = await prisma.user.create({
    data: { firstName: 'Albert', lastName: 'Einstein', email: 'prof.sciences@jeanpiaget.bj', password: hashedPw, role: 'TEACHER' }
  });
  const profSciences = await prisma.teacherProfile.create({ data: { userId: profSciencesUser.id } });

  // 8. Affectations (Teaching Assignments)
  const assignMaths6eA = await prisma.teachingAssignment.create({ data: { teacherId: profMaths.id, subjectId: subjects.maths.id, classId: class6eA.id } });
  const assignMathsTleD = await prisma.teachingAssignment.create({ data: { teacherId: profMaths.id, subjectId: subjects.maths.id, classId: classTleD.id } });
  
  const assignFr6eA = await prisma.teachingAssignment.create({ data: { teacherId: profLettres.id, subjectId: subjects.fr.id, classId: class6eA.id } });
  const assignPhiloTleD = await prisma.teachingAssignment.create({ data: { teacherId: profLettres.id, subjectId: subjects.philo.id, classId: classTleD.id } });

  const assignPC6eA = await prisma.teachingAssignment.create({ data: { teacherId: profSciences.id, subjectId: subjects.pc.id, classId: class6eA.id } });
  const assignSVT6eA = await prisma.teachingAssignment.create({ data: { teacherId: profSciences.id, subjectId: subjects.svt.id, classId: class6eA.id } });
  const assignPCTleD = await prisma.teachingAssignment.create({ data: { teacherId: profSciences.id, subjectId: subjects.pc.id, classId: classTleD.id } });

  // 9. Élèves
  const elevesData = [
    { fn: 'Ali', ln: 'Boco', classId: class6eA.id, email: 'ali.boco@eleve.jeanpiaget.bj' },
    { fn: 'Fatou', ln: 'Sena', classId: class6eA.id, email: 'fatou.sena@eleve.jeanpiaget.bj' },
    { fn: 'Komi', ln: 'Dossou', classId: class6eB.id, email: 'komi.dossou@eleve.jeanpiaget.bj' },
    { fn: 'Amina', ln: 'Traore', classId: class5eA.id, email: 'amina.traore@eleve.jeanpiaget.bj' },
    { fn: 'Marc', ln: 'Kouassi', classId: classTleD.id, email: 'marc.kouassi@eleve.jeanpiaget.bj' },
    { fn: 'Sophie', ln: 'Mensah', classId: classTleD.id, email: 'sophie.mensah@eleve.jeanpiaget.bj' },
  ];

  const students = [];
  for (const ed of elevesData) {
    const u = await prisma.user.create({
      data: { firstName: ed.fn, lastName: ed.ln, email: ed.email, password: hashedPw, role: 'STUDENT' }
    });
    const s = await prisma.studentProfile.create({
      data: { userId: u.id, classId: ed.classId }
    });
    students.push(s);
  }

  // 10. Notes (Exemples pour quelques élèves)
  const eleve6eA_1 = students[0]; // Ali
  const eleve6eA_2 = students[1]; // Fatou
  const eleveTleD_1 = students[4]; // Marc

  const grades = [
    { value: 14.5, type: 'INTERROGATION', evaluationName: 'Interro 1', studentId: eleve6eA_1.id, assignmentId: assignMaths6eA.id, termId: term1.id },
    { value: 16, type: 'INTERROGATION', evaluationName: 'Interro 2', studentId: eleve6eA_1.id, assignmentId: assignMaths6eA.id, termId: term1.id },
    { value: 12, type: 'DEVOIR', evaluationName: 'Devoir 1', studentId: eleve6eA_1.id, assignmentId: assignMaths6eA.id, termId: term1.id },
    { value: 13.5, type: 'DEVOIR', evaluationName: 'Devoir 2', studentId: eleve6eA_1.id, assignmentId: assignMaths6eA.id, termId: term1.id },
    
    { value: 15, type: 'INTERROGATION', evaluationName: 'Interro 1', studentId: eleve6eA_1.id, assignmentId: assignFr6eA.id, termId: term1.id },
    
    { value: 10, type: 'INTERROGATION', evaluationName: 'Interro 1', studentId: eleveTleD_1.id, assignmentId: assignMathsTleD.id, termId: term1.id },
    { value: 13, type: 'DEVOIR', evaluationName: 'Devoir 1', studentId: eleveTleD_1.id, assignmentId: assignPhiloTleD.id, termId: term1.id },
    { value: 17, type: 'DEVOIR', evaluationName: 'Devoir 2', studentId: eleveTleD_1.id, assignmentId: assignPCTleD.id, termId: term1.id },
  ];

  for (const g of grades) {
    await prisma.grade.create({ data: g });
  }

  console.log('✅ Seed terminé avec succès !');
  console.log('Identifiants de test :');
  console.log(' - Admin : admin@jeanpiaget.bj / password123');
  console.log(' - Prof (Maths) : prof.maths@jeanpiaget.bj / password123');
  console.log(' - Elève (Ali 6eA) : ali.boco@eleve.jeanpiaget.bj / password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
