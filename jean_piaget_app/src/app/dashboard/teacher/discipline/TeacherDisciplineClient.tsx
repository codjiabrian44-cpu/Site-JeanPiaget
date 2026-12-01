"use client";

import { useState } from "react";
import { addDisciplineRecord } from "./actions";
import { AlertCircle, Plus, CheckCircle2, MessageSquare, User, BookOpen } from "lucide-react";

type Props = {
  assignments: any[];
  records: any[];
};

export default function TeacherDisciplineClient({ assignments, records }: Props) {
  const [assignmentId, setAssignmentId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [type, setType] = useState("NEGATIVE");
  const [description, setDescription] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const selectedAssignment = assignments.find(a => a.id === assignmentId);
  const students = selectedAssignment?.class?.students || [];

  const activeRecords = records.filter(r => 
    !selectedAssignment || (r.subjectId === selectedAssignment.subjectId && students.some((s: any) => s.id === r.studentId))
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment || !studentId || !description.trim()) return;

    setIsSubmitting(true);
    setSuccessMsg("");
    try {
      await addDisciplineRecord(studentId, selectedAssignment.subjectId, type, description);
      setSuccessMsg("Signalement ajouté avec succès.");
      setDescription("");
      setStudentId("");
    } catch (err: any) {
      alert(err.message || "Erreur d'ajout.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 min-h-[600px]">
      
      {/* HEADER : Sélecteur de classe */}
      <div className="mb-8 p-6 bg-gray-50 rounded-2xl border border-gray-100">
        <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Sélectionnez une classe</label>
        <select 
          value={assignmentId} 
          onChange={(e) => {
            setAssignmentId(e.target.value);
            setStudentId("");
            setSuccessMsg("");
          }}
          className="w-full md:w-1/2 bg-white border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jp-primary/20 outline-none transition"
        >
          <option value="">-- Choisissez une affectation --</option>
          {assignments.map(a => (
            <option key={a.id} value={a.id}>
              {a.class.name} - {a.subject.name}
            </option>
          ))}
        </select>
      </div>

      {!assignmentId ? (
        <div className="flex flex-col items-center justify-center text-gray-400 py-12">
          <MessageSquare size={48} className="mb-4 opacity-50" />
          <p>Sélectionnez une classe pour afficher ou ajouter des signalements.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* COLONNE GAUCHE : Formulaire d'ajout */}
          <div className="lg:col-span-1 space-y-6">
            <h2 className="text-xl font-bold font-outfit text-jp-ink flex items-center gap-2">
              <Plus size={20} className="text-jp-primary" />
              Nouveau signalement
            </h2>
            
            <form onSubmit={handleSubmit} className="bg-gray-50 border border-gray-100 rounded-2xl p-6 space-y-4">
              {successMsg && (
                <div className="p-3 bg-green-50 text-green-700 rounded-lg text-sm font-medium flex items-center gap-2">
                  <CheckCircle2 size={16} /> {successMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Élève</label>
                <select 
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm outline-none"
                  required
                >
                  <option value="">Sélectionnez l'élève</option>
                  {students.map((s: any) => (
                    <option key={s.id} value={s.id}>{s.user.lastName} {s.user.firstName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Type</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setType("NEGATIVE")}
                    className={`flex-1 py-2 rounded-xl text-sm font-bold border transition ${type === "NEGATIVE" ? "bg-red-50 text-red-700 border-red-200" : "bg-white text-gray-500 border-gray-200"}`}
                  >
                    Négatif
                  </button>
                  <button
                    type="button"
                    onClick={() => setType("POSITIVE")}
                    className={`flex-1 py-2 rounded-xl text-sm font-bold border transition ${type === "POSITIVE" ? "bg-green-50 text-green-700 border-green-200" : "bg-white text-gray-500 border-gray-200"}`}
                  >
                    Positif
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Description</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Décrivez brièvement le comportement..."
                  className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm outline-none min-h-[100px]"
                  required
                />
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting || !studentId || !description.trim()}
                className="w-full bg-jp-primary text-white rounded-xl py-3 font-semibold transition hover:bg-jp-primaryLight disabled:opacity-50"
              >
                {isSubmitting ? "Enregistrement..." : "Enregistrer"}
              </button>
            </form>
          </div>

          {/* COLONNE DROITE : Historique */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-bold font-outfit text-jp-ink flex items-center gap-2">
              <AlertCircle size={20} className="text-gray-400" />
              Historique de la classe
            </h2>
            
            <div className="space-y-4">
              {activeRecords.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-gray-200 rounded-2xl text-gray-400">
                  Aucun signalement pour cette classe.
                </div>
              ) : (
                activeRecords.map((r: any) => (
                  <div key={r.id} className="flex gap-4 p-4 border border-gray-100 rounded-2xl hover:shadow-sm transition bg-white">
                    <div className={`w-12 h-12 rounded-full flex flex-col items-center justify-center shrink-0 ${r.type === 'POSITIVE' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                      {r.type === 'POSITIVE' ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-bold text-jp-ink">{r.student.user.firstName} {r.student.user.lastName}</h4>
                        <span className="text-xs text-gray-400">{new Date(r.date).toLocaleDateString("fr-FR")}</span>
                      </div>
                      <p className="text-sm text-gray-600">{r.description}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
