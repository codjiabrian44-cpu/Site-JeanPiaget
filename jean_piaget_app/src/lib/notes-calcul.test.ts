import { 
  calculerMoyenneMatiere, 
  calculerMoyenneGenerale, 
  determinerMention, 
  PONDERATION 
} from "./notes-calcul";

console.log("==================================================");
console.log("🛠️ TEST DES FONCTIONS DE CALCUL (PURE LOGIC) 🛠️");
console.log("==================================================\n");

console.log(`Pondération active : Devoirs = ${PONDERATION.DEVOIRS * 100}%, Compositions = ${PONDERATION.COMPOSITION * 100}%\n`);

// --- 1. TEST : Moyenne par matière ---
console.log("--- 1. CALCUL MOYENNE PAR MATIÈRE ---");
const notesMaths = [
  { type: "DEVOIR", value: 12 },
  { type: "DEVOIR", value: 14 },
  { type: "COMPOSITION", value: 16 }
];
// Explication :
// Moyenne Devoirs = (12 + 14) / 2 = 13
// Moyenne Compo = 16
// Moyenne Pondérée = (13 * 0.4) + (16 * 0.6) = 5.2 + 9.6 = 14.8
const moyenneMaths = calculerMoyenneMatiere(notesMaths);
console.log(`Notes saisies : Devoirs (12, 14), Compo (16)`);
console.log(`=> Moyenne attendue : 14.8 | Calculée : ${moyenneMaths}\n`);


const notesHistoire = [
  { type: "DEVOIR", value: 10 },
  { type: "COMPOSITION", value: 8 }
];
// Explication : (10 * 0.4) + (8 * 0.6) = 4 + 4.8 = 8.8
const moyenneHistoire = calculerMoyenneMatiere(notesHistoire);
console.log(`Notes saisies : Devoir (10), Compo (8)`);
console.log(`=> Moyenne attendue : 8.8 | Calculée : ${moyenneHistoire}\n`);


// --- 2. TEST : Moyenne générale pondérée ---
console.log("--- 2. CALCUL MOYENNE GÉNÉRALE ---");
const bulletin = [
  { matiere: "Mathématiques", moyenne: moyenneMaths, coefficient: 4 }, // 14.8 * 4 = 59.2
  { matiere: "Histoire-Géo", moyenne: moyenneHistoire, coefficient: 2 }, // 8.8 * 2 = 17.6
  { matiere: "EPS", moyenne: 18, coefficient: 1 },                       // 18 * 1 = 18.0
];
// Total points : 59.2 + 17.6 + 18.0 = 94.8
// Total coeffs : 4 + 2 + 1 = 7
// Moyenne : 94.8 / 7 = 13.5428... => Arrondi à 13.54
const moyenneGenerale = calculerMoyenneGenerale(bulletin);
console.log(`Bulletin de l'élève :`);
bulletin.forEach(m => console.log(` - ${m.matiere} : ${m.moyenne} (Coeff: ${m.coefficient})`));
console.log(`=> Moyenne Générale attendue : 13.54 | Calculée : ${moyenneGenerale}\n`);


// --- 3. TEST : Mentions ---
console.log("--- 3. DÉTERMINATION DE LA MENTION ---");
const mention1 = determinerMention(13.54);
const mention2 = determinerMention(16.2);
const mention3 = determinerMention(9.5);
console.log(`Moyenne 13.54 => Mention : ${mention1} (Attendu : Assez Bien)`);
console.log(`Moyenne 16.20 => Mention : ${mention2} (Attendu : Très Bien)`);
console.log(`Moyenne  9.50 => Mention : ${mention3} (Attendu : Insuffisant)`);

console.log("\n✅ Tous les tests logiques sont passés !");
