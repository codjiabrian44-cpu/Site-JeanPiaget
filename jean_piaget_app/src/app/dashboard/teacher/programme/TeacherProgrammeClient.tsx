"use client";

import { useState } from "react";
import { addChapter, updateChapterStatus, deleteChapter } from "./actions";
import { BookOpen, Plus, Trash2, CheckCircle2, Circle, PlayCircle } from "lucide-react";

type Props = {
  assignments: any[];
  curriculum: any[];
};

export default function TeacherProgrammeClient({ assignments, curriculum }: Props) {
  const [assignmentId, setAssignmentId] = useState("");
  const [newChapter, setNewChapter] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedAssignment = assignments.find(a => a.id === assignmentId);
  const activeCurriculum = curriculum.filter(c => 
    selectedAssignment && c.classId === selectedAssignment.classId && c.subjectId === selectedAssignment.subjectId
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment || !newChapter.trim()) return;
    
    setIsSubmitting(true);
    try {
      await addChapter(selectedAssignment.classId, selectedAssignment.subjectId, newChapter);
      setNewChapter("");
    } catch (err: any) {
      alert(err.message || "Erreur d'ajout");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (chapterId: string, status: string) => {
    if (!selectedAssignment) return;
    try {
      await updateChapterStatus(chapterId, selectedAssignment.classId, selectedAssignment.subjectId, status);
    } catch (err: any) {
      alert(err.message || "Erreur de mise à jour");
    }
  };

  const handleDelete = async (chapterId: string) => {
    if (!selectedAssignment || !confirm("Supprimer ce chapitre ?")) return;
    try {
      await deleteChapter(chapterId, selectedAssignment.classId, selectedAssignment.subjectId);
    } catch (err: any) {
      alert(err.message || "Erreur de suppression");
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 min-h-[600px]">
      
      {/* Sélecteur de classe */}
      <div className="mb-8 p-6 bg-gray-50 rounded-2xl border border-gray-100 flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-[250px]">
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Classe et Matière</label>
          <select 
            value={assignmentId} 
            onChange={(e) => setAssignmentId(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jp-primary/20 outline-none transition"
          >
            <option value="">Sélectionnez votre affectation...</option>
            {assignments.map(a => (
              <option key={a.id} value={a.id}>
                {a.class.name} - {a.subject.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!assignmentId ? (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 py-12">
          <span className="text-4xl mb-3">📖</span>
          <p>Sélectionnez une affectation pour gérer le cahier de texte.</p>
        </div>
      ) : (
        <div className="space-y-8">
          
          {/* Formulaire d'ajout */}
          <form onSubmit={handleAdd} className="flex gap-4">
            <input 
              type="text" 
              placeholder="Nom du nouveau chapitre ou de la leçon..." 
              value={newChapter}
              onChange={(e) => setNewChapter(e.target.value)}
              className="flex-1 bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-jp-primary/20"
              required
            />
            <button 
              type="submit" 
              disabled={isSubmitting || !newChapter.trim()}
              className="bg-jp-primary text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 hover:bg-jp-primaryLight transition disabled:opacity-50"
            >
              <Plus size={18} /> Ajouter
            </button>
          </form>

          {/* Liste des chapitres */}
          <div className="border border-gray-100 rounded-2xl overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase font-semibold border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Chapitre / Leçon</th>
                  <th className="px-6 py-4 w-48 text-center">Progression</th>
                  <th className="px-6 py-4 w-24 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {activeCurriculum.map((chapter) => (
                  <tr key={chapter.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-6 py-4 font-medium text-jp-ink flex items-center gap-3">
                      <BookOpen size={16} className="text-gray-400" />
                      {chapter.chapterName}
                    </td>
                    <td className="px-6 py-4">
                      <select 
                        value={chapter.status}
                        onChange={(e) => handleStatusChange(chapter.id, e.target.value)}
                        className={`w-full p-2 border rounded-lg outline-none text-xs font-bold transition
                          ${chapter.status === 'DONE' ? 'bg-green-50 border-green-200 text-green-700' : 
                            chapter.status === 'IN_PROGRESS' ? 'bg-blue-50 border-blue-200 text-blue-700' : 
                            'bg-gray-50 border-gray-200 text-gray-500'}`}
                      >
                        <option value="TODO">À Venir</option>
                        <option value="IN_PROGRESS">En Cours</option>
                        <option value="DONE">Terminé</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => handleDelete(chapter.id)} className="text-red-400 hover:text-red-600 transition" title="Supprimer">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
                {activeCurriculum.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-gray-400">
                      Aucun chapitre renseigné pour le moment.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
