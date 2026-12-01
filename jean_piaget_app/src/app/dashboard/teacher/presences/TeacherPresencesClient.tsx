"use client";

import { useState, useEffect } from "react";
import { saveAttendances, getAttendancesByDate } from "./actions";
import { CheckCircle2, Save, XCircle, Clock, Loader2 } from "lucide-react";

type Props = {
  assignments: any[];
  terms: any[]; // Gardé pour compatibilité de props si nécessaire
};

export default function TeacherPresencesClient({ assignments }: Props) {
  const [assignmentId, setAssignmentId] = useState("");
  // Composant de date fiable, par défaut la date du jour locale formatée YYYY-MM-DD
  const [date, setDate] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  });
  
  // State: studentId -> "PRESENT" | "ABSENT" | "LATE"
  const [statuses, setStatuses] = useState<Record<string, "PRESENT" | "ABSENT" | "LATE">>({});
  
  const [isFetching, setIsFetching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const selectedAssignment = assignments.find(a => a.id === assignmentId);
  const students = selectedAssignment?.class?.students || [];

  // Chargement des présences existantes
  useEffect(() => {
    if (!selectedAssignment || !date) return;
    
    let isMounted = true;
    const fetchExisting = async () => {
      setIsFetching(true);
      setSuccessMsg("");
      try {
        const existingStatuses = await getAttendancesByDate(assignmentId, date);
        if (!isMounted) return;

        // Pré-remplir avec les existants, et PRESENT par défaut pour les autres
        const newStatuses: Record<string, "PRESENT" | "ABSENT" | "LATE"> = {};
        students.forEach((s: any) => {
          newStatuses[s.id] = (existingStatuses[s.id] as any) || "PRESENT";
        });
        setStatuses(newStatuses);
      } catch (err: any) {
        console.error("Erreur de chargement des présences:", err);
      } finally {
        if (isMounted) setIsFetching(false);
      }
    };

    fetchExisting();
    return () => { isMounted = false; };
  }, [assignmentId, date, selectedAssignment, students]);

  const handleStatusChange = (studentId: string, status: "PRESENT" | "ABSENT" | "LATE") => {
    setStatuses(prev => ({ ...prev, [studentId]: status }));
  };

  const handleSave = async () => {
    if (!assignmentId || !date) return;
    setIsSaving(true);
    setSuccessMsg("");

    try {
      const payload = Object.entries(statuses).map(([studentId, status]) => ({
        studentId,
        status: status as "PRESENT" | "ABSENT" | "LATE"
      }));

      // Une seule transaction serveur
      await saveAttendances(assignmentId, date, payload);
      setSuccessMsg("L'appel a été enregistré avec succès !");
    } catch (err: any) {
      alert(err.message || "Erreur lors de la sauvegarde.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden flex flex-col p-8">
      
      {/* HEADER : Sélecteurs */}
      <div className="flex flex-wrap gap-4 items-end mb-8 bg-gray-50 p-6 rounded-2xl border border-gray-100">
        <div className="flex-1 min-w-[250px]">
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Classe et Matière</label>
          <select 
            value={assignmentId} 
            onChange={(e) => setAssignmentId(e.target.value)}
            disabled={isFetching || isSaving}
            className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jp-primary/20 outline-none transition disabled:opacity-60"
          >
            <option value="">Sélectionnez votre classe...</option>
            {assignments.map(a => (
              <option key={a.id} value={a.id}>
                {a.class.name} - {a.subject.name}
              </option>
            ))}
          </select>
        </div>

        <div className="w-48">
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Date du cours</label>
          <input 
            type="date" 
            value={date} 
            onChange={(e) => setDate(e.target.value)}
            disabled={isFetching || isSaving}
            className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jp-primary/20 outline-none transition disabled:opacity-60"
          />
        </div>
      </div>

      {successMsg && (
        <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-xl flex items-center gap-3 font-medium text-sm">
          <CheckCircle2 size={18} /> {successMsg}
        </div>
      )}

      {/* TABLEAU DES ÉLÈVES */}
      {!assignmentId ? (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 py-12">
          <span className="text-4xl mb-3">📋</span>
          <p>Sélectionnez une classe pour faire l'appel.</p>
        </div>
      ) : isFetching ? (
        <div className="flex-1 flex flex-col items-center justify-center text-jp-primary py-12">
          <Loader2 size={32} className="animate-spin mb-3" />
          <p className="font-medium text-gray-500 text-sm">Chargement du registre d'appel...</p>
        </div>
      ) : students.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 py-12">
          <p>Aucun élève inscrit dans cette classe.</p>
        </div>
      ) : (
        <div className="flex-1 overflow-x-auto border border-gray-200 rounded-2xl">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase font-semibold">
              <tr>
                <th className="px-6 py-4">Nom de l'élève</th>
                <th className="px-6 py-4 text-center">Statut (Aujourd'hui)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {students.map((student: any) => {
                const status = statuses[student.id] || "PRESENT";
                return (
                  <tr key={student.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 font-medium text-jp-ink">
                      {student.user.lastName} {student.user.firstName}
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleStatusChange(student.id, "PRESENT")}
                          className={`flex flex-col items-center justify-center w-24 py-2 rounded-xl border transition ${status === "PRESENT" ? "bg-green-50 border-green-500 text-green-700 shadow-sm" : "bg-white border-gray-200 text-gray-400 hover:bg-gray-50"}`}
                        >
                          <CheckCircle2 size={20} className="mb-1" />
                          <span className="text-[10px] font-bold uppercase">Présent</span>
                        </button>
                        
                        <button
                          onClick={() => handleStatusChange(student.id, "LATE")}
                          className={`flex flex-col items-center justify-center w-24 py-2 rounded-xl border transition ${status === "LATE" ? "bg-amber-50 border-amber-500 text-amber-700 shadow-sm" : "bg-white border-gray-200 text-gray-400 hover:bg-gray-50"}`}
                        >
                          <Clock size={20} className="mb-1" />
                          <span className="text-[10px] font-bold uppercase">Retard</span>
                        </button>

                        <button
                          onClick={() => handleStatusChange(student.id, "ABSENT")}
                          className={`flex flex-col items-center justify-center w-24 py-2 rounded-xl border transition ${status === "ABSENT" ? "bg-red-50 border-red-500 text-red-700 shadow-sm" : "bg-white border-gray-200 text-gray-400 hover:bg-gray-50"}`}
                        >
                          <XCircle size={20} className="mb-1" />
                          <span className="text-[10px] font-bold uppercase">Absent</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* BOUTON SAUVEGARDER */}
      {assignmentId && students.length > 0 && (
        <div className="mt-8 flex justify-end">
          <button 
            onClick={handleSave}
            disabled={isSaving || isFetching}
            className={`bg-jp-primary text-white rounded-xl px-8 py-3 font-semibold flex items-center gap-3 transition shadow-lg shadow-jp-primary/30 ${(isSaving || isFetching) ? "opacity-50 cursor-not-allowed" : "hover:bg-jp-primaryLight"}`}
          >
            {isSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
            {isSaving ? "Enregistrement..." : "Valider l'appel"}
          </button>
        </div>
      )}
    </div>
  );
}
