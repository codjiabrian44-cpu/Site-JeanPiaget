import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import ChildSelector from "./ChildSelector";
import { cookies } from "next/headers";

export default async function ParentLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "PARENT") {
    redirect("/login");
  }

  const userId = (session.user as any).id;
  const parent = await prisma.parentProfile.findUnique({
    where: { userId },
    include: { students: { include: { user: true } } }
  });

  if (!parent || parent.students.length === 0) {
    return <div className="p-8 text-red-500">Aucun enfant n'est rattaché à votre profil. Veuillez contacter l'administration.</div>;
  }

  const childrenOptions = parent.students.map((c: any) => ({
    id: c.id,
    name: `${c.user.firstName} ${c.user.lastName}`
  }));

  // Déterminer l'enfant sélectionné via le cookie ou prendre le premier par défaut
  const cookieStore = cookies();
  const selectedChildId = cookieStore.get("selectedChildId")?.value || childrenOptions[0].id;

  return (
    <div className="space-y-6">
      {/* Sélecteur Global affiché au-dessus de tout le contenu Parent */}
      <ChildSelector childrenOptions={childrenOptions} currentId={selectedChildId} />
      
      {/* Contenu spécifique de la page (page.tsx, presences/page.tsx, etc.) */}
      <div>
        {children}
      </div>
    </div>
  );
}
