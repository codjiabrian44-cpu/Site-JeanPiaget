"use client";

import { BookOpen, CheckCircle2, Circle, PlayCircle } from "lucide-react";

type CurriculumItem = {
  id: string;
  chapterName: string;
  status: string;
  subject: { name: string };
};

type Props = {
  curriculum: CurriculumItem[];
  studentName: string;
  className: string;
};

export default function ParentProgrammeClient({ curriculum, studentName, className }: Props) {
  // Grouper les chapitres par matière
  const groupedCurriculum = curriculum.reduce((acc: Record<string, CurriculumItem[]>, curr) => {
    if (!acc[curr.subject.name]) acc[curr.subject.name] = [];
    acc[curr.subject.name].push(curr);
    return acc;
  }, {});

  if (curriculum.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
        <span className="text-4xl mb-4 block">📚</span>
        <h3 className="text-xl font-bold font-outfit text-jp-ink mb-2">Aucun programme renseigné</h3>
        <p className="text-gray-500">Les professeurs de {studentName} n'ont pas encore ajouté de chapitres au cahier de texte de la classe de {className}.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {Object.entries(groupedCurriculum).map(([subjectName, chapters]) => (
        <div key={subjectName} className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gray-50/80 px-6 py-4 border-b border-gray-100 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100/50 flex items-center justify-center text-jp-primary">
              <BookOpen size={20} />
            </div>
            <h2 className="text-xl font-bold text-jp-ink font-outfit">{subjectName}</h2>
          </div>
          
          <div className="p-2">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-400 uppercase font-semibold">
                <tr>
                  <th className="px-6 py-3">Chapitre / Leçon</th>
                  <th className="px-6 py-3 w-48 text-center">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {chapters.map(chapter => (
                  <tr key={chapter.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-6 py-4 font-medium text-jp-ink">{chapter.chapterName}</td>
                    <td className="px-6 py-4 text-center flex justify-center">
                      <span className={`px-3 py-1.5 rounded-lg flex items-center gap-2 text-xs font-bold w-fit
                        ${chapter.status === 'DONE' ? 'bg-green-50 text-green-700 border border-green-100' : 
                          chapter.status === 'IN_PROGRESS' ? 'bg-blue-50 text-blue-700 border border-blue-100' : 
                          'bg-gray-100 text-gray-600 border border-gray-200'}`}
                      >
                        {chapter.status === 'DONE' && <><CheckCircle2 size={14} /> Terminé</>}
                        {chapter.status === 'IN_PROGRESS' && <><PlayCircle size={14} /> En Cours</>}
                        {chapter.status === 'TODO' && <><Circle size={14} /> À Venir</>}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
