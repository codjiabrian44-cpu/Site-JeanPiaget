import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { BookOpen, Users, Edit3, ArrowRight } from "lucide-react";

export default async function TeacherDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "TEACHER") {
    redirect("/login");
  }

  const userId = (session.user as any).id;
  const teacher = await prisma.teacherProfile.findUnique({
    where: { userId },
    include: {
      assignments: {
        include: {
          class: { include: { _count: { select: { students: true } } } },
          subject: true
        }
      }
    }
  });

  if (!teacher) return <div className="p-8 text-red-500">Profil introuvable.</div>;

  const totalClasses = teacher.assignments.length;
  const totalStudents = teacher.assignments.reduce((sum, a) => sum + a.class._count.students, 0);

  return (
    <div className="space-y-8">
      <div className="mb-4">
        <h1 className="text-3xl font-bold font-outfit text-jp-ink">Espace Enseignant</h1>
        <p className="text-gray-500 mt-1">Gérez vos classes et vos évaluations.</p>
      </div>

      {/* STATISTIQUES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-jp-primary/10 text-jp-primary flex items-center justify-center">
            <BookOpen size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Classes assignées</p>
            <h3 className="text-2xl font-bold font-outfit">{totalClasses}</h3>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-jp-green/10 text-jp-green flex items-center justify-center">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Élèves à évaluer</p>
            <h3 className="text-2xl font-bold font-outfit">{totalStudents}</h3>
          </div>
        </div>
      </div>

      {/* RACCOURCIS */}
      <div>
        <h2 className="text-xl font-bold font-outfit text-jp-ink mb-4">Actions rapides</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Link href="/dashboard/teacher/notes" className="group block bg-gradient-to-br from-jp-primary to-jp-primaryLight rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-white/20 rounded-xl">
                <Edit3 size={24} />
              </div>
              <ArrowRight size={24} className="opacity-0 group-hover:opacity-100 transition-opacity translate-x-[-10px] group-hover:translate-x-0" />
            </div>
            <h3 className="text-xl font-bold mb-1">Saisir les notes</h3>
            <p className="text-white/80 text-sm">Enregistrez les devoirs et compositions pour ce trimestre.</p>
          </Link>
        </div>
      </div>

      {/* LISTE DES AFFECTATIONS */}
      <div>
        <h2 className="text-xl font-bold font-outfit text-jp-ink mb-4">Mes Affectations</h2>
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 font-semibold uppercase text-xs">
              <tr>
                <th className="px-6 py-4">Matière</th>
                <th className="px-6 py-4">Classe</th>
                <th className="px-6 py-4">Effectif</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {teacher.assignments.map(a => (
                <tr key={a.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 font-medium text-jp-ink">{a.subject.name}</td>
                  <td className="px-6 py-4 font-medium text-gray-600">{a.class.name}</td>
                  <td className="px-6 py-4 text-gray-500">{a.class._count.students} élèves</td>
                </tr>
              ))}
              {teacher.assignments.length === 0 && (
                <tr><td colSpan={3} className="px-6 py-8 text-center text-gray-400">Aucune affectation.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
