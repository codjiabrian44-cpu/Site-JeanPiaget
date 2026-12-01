# Site Jean Piaget — Plateforme de Gestion Scolaire

Application web complète de gestion scolaire pour l'établissement **Jean Piaget**, déployée en ligne sur Vercel.

- **Site en ligne** : [https://site-jean-piaget.vercel.app](https://site-jean-piaget.vercel.app)
- **Dépôt GitHub** : [https://github.com/codjiabrian44-cpu/Site-JeanPiaget](https://github.com/codjiabrian44-cpu/Site-JeanPiaget)

## Stack technique

- **Frontend & Backend** : Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Framer Motion
- **Base de données & ORM** : PostgreSQL (Neon) + Prisma (`@prisma/client`)
- **Authentification** : NextAuth.js (JWT + `bcryptjs`)
- **Visualisation & Documents** : Recharts, Three.js (`@react-three/fiber`, `@react-three/drei`), `@react-pdf/renderer` (génération de bulletins PDF), Nodemailer

## Fonctionnalités par rôle

- **Administrateur** (`/dashboard/admin`) : gestion des utilisateurs, classes, niveaux/séries, coefficients, années/trimestres académiques, suivi des absences et de la discipline.
- **Enseignant** (`/dashboard/teacher`) : saisie des notes, appel et présences, cahier de texte / progression du programme, signalements disciplinaires, partage d'archives.
- **Élève & Parent** (`/dashboard/student`, `/dashboard/parent`) : consultation des notes et graphiques de moyenne, téléchargement des bulletins PDF (`/api/bulletin`), suivi des absences, de la discipline, du programme et des archives.

## Structure du dépôt

```text
Site-JeanPiaget/
└── jean_piaget_app/
    ├── prisma/
    │   ├── schema.prisma   # Schéma PostgreSQL
    │   └── seed.ts         # Données initiales (année, classes, matières, comptes)
    ├── public/             # Ressources statiques
    ├── src/
    │   ├── app/            # Pages App Router, API routes et Server Actions
    │   ├── components/     # Composants UI, graphiques, PDF et scène 3D
    │   ├── lib/            # Auth, Prisma, calculs de notes, mail
    │   └── types/          # Définitions TypeScript (NextAuth)
    ├── .env.example        # Exemple de variables d'environnement
    └── package.json
```

## Installation en local

```bash
cd jean_piaget_app
npm install
```

1. Copiez `.env.example` vers `.env` et renseignez vos variables (`DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`).
2. Synchronisez le schéma Prisma et injectez les données initiales :

```bash
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
```

3. Lancez le serveur de développement :

```bash
npm run dev
```

L'application est accessible sur `http://localhost:3000`.

## Déploiement (Vercel + Neon)

- **Root Directory** sur Vercel : `jean_piaget_app`
- **Variables d'environnement** requises : `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL` (et optionnellement `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`).
