import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import AdminAbsencesClient from "./AdminAbsencesClient";

export default async function AdminAbsencesPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  // Fetch pending justifications
  const pendingAttendances = await prisma.attendance.findMany({
    where: { justificationStatus: "PENDING" },
    include: {
      student: { include: { user: true, class: true } },
      assignment: { include: { subject: true } }
    },
    orderBy: { date: "desc" }
  });

  // Fetch recently processed ones (optional for history, but let's just send pending for now)
  const historyAttendances = await prisma.attendance.findMany({
    where: { justificationStatus: { in: ["APPROVED", "REJECTED"] } },
    include: {
      student: { include: { user: true, class: true } },
      assignment: { include: { subject: true } }
    },
    orderBy: { date: "desc" },
    take: 20
  });

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h1 className="text-3xl font-bold font-outfit text-jp-ink">Justifications d'Absences</h1>
        <p className="text-gray-500 mt-1">Examinez et validez les motifs d'absences soumis par les parents.</p>
      </div>

      <AdminAbsencesClient pending={pendingAttendances} history={historyAttendances} />
    </div>
  );
}
