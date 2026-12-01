import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import AdminDisciplineClient from "./AdminDisciplineClient";

export default async function AdminDisciplinePage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const classes = await prisma.class.findMany({
    orderBy: { name: "asc" }
  });

  const records = await prisma.disciplineRecord.findMany({
    include: {
      student: { include: { user: true, class: true } },
      teacher: { include: { user: true } },
      subject: true
    },
    orderBy: { date: "desc" }
  });

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h1 className="text-3xl font-bold font-outfit text-jp-ink">Discipline globale</h1>
        <p className="text-gray-500 mt-1">Supervisez l'ensemble des signalements (positifs et négatifs) de l'établissement.</p>
      </div>

      <AdminDisciplineClient classes={classes} records={records} />
    </div>
  );
}
