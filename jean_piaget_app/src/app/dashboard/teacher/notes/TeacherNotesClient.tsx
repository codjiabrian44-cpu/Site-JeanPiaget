"use client";

import { useState, useEffect } from "react";
import { saveGrades } from "./actions";
import { Save, AlertCircle } from "lucide-react";

type Props = {
  assignments: any[];
  terms: any[];
};

export default function TeacherNotesClient({ assignments, terms }: Props) {
  const [assignmentId, setAssignmentId] = useState("");
  const [termId, setTermId] = useState(terms.length > 0 ? terms[0].id : "");
  
  // State structuré : studentId -> { int1, int2, int3, int4, dev1, dev2 }
  const [grades, setGrades] = useState<Record<string, { int1: string, int2: string, int3: string, int4: string, dev1: string, dev2: string }>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const selectedAssignment = assignments.find(a => a.id === assignmentId);
  const students = selectedAssignment?.class?.students || [];

  // Pré-remplissage des notes quand on change de classe ou de trimestre
  useEffect(() => {
    if (!selectedAssignment || !termId) {
      setGrades({});
      return;
    }

    const newGrades: Record<string, { int1: string, int2: string, int3: string, int4: string, dev1: string, dev2: string }> = {};
    
    students.forEach((student: any) => {
      const relevantGrades = student.grades.filter(
        (g: any) => g.assignmentId === assignmentId && g.termId === termId
      );

      const int1 = relevantGrades.find((g: any) => g.evaluationName === "Interro 1" && g.type === "INTERROGATION")?.value?.toString() || "";
      const int2 = relevantGrades.find((g: any) => g.evaluationName === "Interro 2" && g.type === "INTERROGATION")?.value?.toString() || "";
      const int3 = relevantGrades.find((g: any) => g.evaluationName === "Interro 3" && g.type === "INTERROGATION")?.value?.toString() || "";
      const int4 = relevantGrades.find((g: any) => g.evaluationName === "Interro 4" && g.type === "INTERROGATION")?.value?.toString() || "";
      const dev1 = relevantGrades.find((g: any) => g.evaluationName === "Devoir 1" && g.type === "DEVOIR")?.value?.toString() || "";
      const dev2 = relevantGrades.find((g: any) => g.evaluationName === "Devoir 2" && g.type === "DEVOIR")?.value?.toString() || "";

      newGrades[student.id] = { int1, int2, int3, int4, dev1, dev2 };
    });

    setGrades(newGrades);
    setErrorMsg("");
    setSuccessMsg("");
  }, [assignmentId, termId, selectedAssignment]);

  const handleGradeChange = (studentId: string, field: "int1" | "int2" | "int3" | "int4" | "dev1" | "dev2", value: string) => {
    setGrades(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: value
      }
    }));
  };

  const handleSave = async () => {
    if (!assignmentId || !termId) return;
    setIsSaving(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const payload: { studentId: string; type: string; evaluationName: string; value: number }[] = [];

      for (const studentId in grades) {
        const row = grades[studentId];
        
        // Validation basique côté client (le serveur fera sa propre validation stricte)
        const parseGrade = (val: string) => {
          if (!val) return null;
          const num = parseFloat(val.replace(',', '.'));
          if (isNaN(num) || num < 0 || num > 20) throw new Error("Les notes doivent être entre 0 et 20.");
          return num;
        };

        const vInt1 = parseGrade(row.int1);
        if (vInt1 !== null) payload.push({ studentId, type: "INTERROGATION", evaluationName: "Interro 1", value: vInt1 });

        const vInt2 = parseGrade(row.int2);
        if (vInt2 !== null) payload.push({ studentId, type: "INTERROGATION", evaluationName: "Interro 2", value: vInt2 });

        const vInt3 = parseGrade(row.int3);
        if (vInt3 !== null) payload.push({ studentId, type: "INTERROGATION", evaluationName: "Interro 3", value: vInt3 });

        const vInt4 = parseGrade(row.int4);
        if (vInt4 !== null) payload.push({ studentId, type: "INTERROGATION", evaluationName: "Interro 4", value: vInt4 });

        const vDev1 = parseGrade(row.dev1);
        if (vDev1 !== null) payload.push({ studentId, type: "DEVOIR", evaluationName: "Devoir 1", value: vDev1 });

        const vDev2 = parseGrade(row.dev2);
        if (vDev2 !== null) payload.push({ studentId, type: "DEVOIR", evaluationName: "Devoir 2", value: vDev2 });
      }

      await saveGrades(assignmentId, termId, payload);
      setSuccessMsg("Toutes les notes ont été enregistrées avec succès !");
    } catch (err: any) {
      setErrorMsg(err.message || "Une erreur est survenue lors de l'enregistrement.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden min-h-[600px] flex flex-col p-8">
      
      {/* HEADER : Sélecteurs */}
      <div className="flex flex-wrap gap-4 items-end mb-8 bg-gray-50 p-6 rounded-2xl border border-gray-100">
        <div className="flex-1 min-w-[250px]">
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Classe et Matière</label>
          <select 
            value={assignmentId} 
            onChange={(e) => setAssignmentId(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jp-primary/20 outline-none transition"
          >
            <option value="">Sélectionnez votre classe...</option>
            {assignments.map(a => (
              <option key={a.id} value={a.id}>
                {a.class.name} - {a.subject.name}
              </option>
            ))}
          </select>
        </div>

        <div className="w-64">
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Trimestre</label>
          <select 
            value={termId} 
            onChange={(e) => setTermId(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jp-primary/20 outline-none transition"
          >
            {terms.length === 0 && <option value="">Aucun trimestre actif</option>}
            {terms.map(t => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.academicYear.name})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* MESSAGES */}
      {errorMsg && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl flex items-center gap-3 font-medium text-sm">
          <AlertCircle size={18} /> {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-xl flex items-center gap-3 font-medium text-sm">
          <Save size={18} /> {successMsg}
        </div>
      )}

      {/* TABLEAU DES NOTES */}
      {!assignmentId ? (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
          <span className="text-4xl mb-3">📝</span>
          <p>Veuillez sélectionner une affectation pour commencer la saisie.</p>
        </div>
      ) : students.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
          <p>Aucun élève inscrit dans cette classe.</p>
        </div>
      ) : (
        <div className="flex-1 overflow-x-auto border border-gray-200 rounded-2xl">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase font-semibold">
              <tr>
                <th className="px-4 py-4 min-w-[200px]">Nom de l'élève</th>
                <th className="px-2 py-4 text-center">Int. 1 (/20)</th>
                <th className="px-2 py-4 text-center">Int. 2 (/20)</th>
                <th className="px-2 py-4 text-center">Int. 3 (/20)</th>
                <th className="px-2 py-4 text-center border-r border-gray-100">Int. 4 (/20)</th>
                <th className="px-2 py-4 text-center bg-blue-50/50">Devoir 1 (/20)</th>
                <th className="px-2 py-4 text-center bg-blue-50/50">Devoir 2 (/20)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {students.map((student: any) => (
                <tr key={student.id} className="hover:bg-gray-50/50 transition">
                  <td className="px-4 py-4 font-medium text-jp-ink whitespace-nowrap">
                    {student.user.lastName} {student.user.firstName}
                  </td>
                  <td className="px-2 py-2">
                    <input 
                      type="number" step="0.25" min="0" max="20" placeholder="-"
                      value={grades[student.id]?.int1 || ""}
                      onChange={(e) => handleGradeChange(student.id, "int1", e.target.value)}
                      className="w-16 mx-auto block bg-white border border-gray-200 rounded-lg p-1.5 text-center text-sm focus:border-jp-primary focus:ring-1 focus:ring-jp-primary outline-none transition"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input 
                      type="number" step="0.25" min="0" max="20" placeholder="-"
                      value={grades[student.id]?.int2 || ""}
                      onChange={(e) => handleGradeChange(student.id, "int2", e.target.value)}
                      className="w-16 mx-auto block bg-white border border-gray-200 rounded-lg p-1.5 text-center text-sm focus:border-jp-primary focus:ring-1 focus:ring-jp-primary outline-none transition"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input 
                      type="number" step="0.25" min="0" max="20" placeholder="-"
                      value={grades[student.id]?.int3 || ""}
                      onChange={(e) => handleGradeChange(student.id, "int3", e.target.value)}
                      className="w-16 mx-auto block bg-white border border-gray-200 rounded-lg p-1.5 text-center text-sm focus:border-jp-primary focus:ring-1 focus:ring-jp-primary outline-none transition"
                    />
                  </td>
                  <td className="px-2 py-2 border-r border-gray-100">
                    <input 
                      type="number" step="0.25" min="0" max="20" placeholder="-"
                      value={grades[student.id]?.int4 || ""}
                      onChange={(e) => handleGradeChange(student.id, "int4", e.target.value)}
                      className="w-16 mx-auto block bg-white border border-gray-200 rounded-lg p-1.5 text-center text-sm focus:border-jp-primary focus:ring-1 focus:ring-jp-primary outline-none transition"
                    />
                  </td>
                  <td className="px-2 py-2 bg-blue-50/30">
                    <input 
                      type="number" step="0.25" min="0" max="20" placeholder="-"
                      value={grades[student.id]?.dev1 || ""}
                      onChange={(e) => handleGradeChange(student.id, "dev1", e.target.value)}
                      className="w-16 mx-auto block bg-white border border-blue-200 rounded-lg p-1.5 text-center text-sm focus:border-jp-primary focus:ring-1 focus:ring-jp-primary outline-none transition"
                    />
                  </td>
                  <td className="px-2 py-2 bg-blue-50/30">
                    <input 
                      type="number" step="0.25" min="0" max="20" placeholder="-"
                      value={grades[student.id]?.dev2 || ""}
                      onChange={(e) => handleGradeChange(student.id, "dev2", e.target.value)}
                      className="w-16 mx-auto block bg-white border border-blue-200 rounded-lg p-1.5 text-center text-sm focus:border-jp-primary focus:ring-1 focus:ring-jp-primary outline-none transition"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* BOUTON SAUVEGARDER */}
      {assignmentId && students.length > 0 && (
        <div className="mt-8 flex justify-end">
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className={`bg-jp-primary text-white rounded-xl px-8 py-3 font-semibold flex items-center gap-3 transition shadow-lg shadow-jp-primary/30 ${isSaving ? "opacity-50 cursor-not-allowed" : "hover:bg-jp-primaryLight"}`}
          >
            <Save size={20} />
            {isSaving ? "Enregistrement..." : "Enregistrer les notes"}
          </button>
        </div>
      )}
    </div>
  );
}
