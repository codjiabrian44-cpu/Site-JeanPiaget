import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import AdminUsersClient from "./AdminUsersClient";

export default async function AdminUsersPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const users = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { lastName: "asc" }],
    include: {
      parentProfile: {
        include: {
          students: { include: { user: true, class: true } }
        }
      }
    }
  });

  const classes = await prisma.class.findMany({
    orderBy: { name: "asc" }
  });

  const studentsList = await prisma.studentProfile.findMany({
    include: { user: true, class: true },
    orderBy: { user: { lastName: "asc" } }
  });

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h1 className="text-3xl font-bold font-outfit text-jp-ink">Gestion des Utilisateurs</h1>
        <p className="text-gray-500 mt-1">Créez ou modifiez les comptes élèves, parents et professeurs.</p>
      </div>

      <AdminUsersClient users={users} classes={classes} students={studentsList} />
    </div>
  );
}
