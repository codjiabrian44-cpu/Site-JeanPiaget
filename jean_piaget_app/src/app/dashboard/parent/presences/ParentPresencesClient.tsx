"use client";

import { useState } from "react";
import { Clock, AlertCircle, CheckCircle2, FileText, XCircle } from "lucide-react";
import { submitJustification } from "./actions";

export default function ParentPresencesClient({ attendances }: { attendances: any[] }) {
  const [justifyingId, setJustifyingId] = useState<string | null>(null);
  const [motif, setMotif] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!justifyingId || !motif.trim()) return;

    setLoading(true);
    try {
      await submitJustification(justifyingId, motif);
      setJustifyingId(null);
      setMotif("");
    } catch (err: any) {
      alert(err.message || "Erreur lors de la justification");
    } finally {
      setLoading(false);
    }
  };

  if (attendances.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
        <span className="text-4xl mb-4 block">✅</span>
        <h3 className="text-xl font-bold font-outfit text-jp-ink mb-2">Assiduité parfaite</h3>
        <p className="text-gray-500">Aucune absence ou retard n'a été signalé pour cet élève.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase font-semibold border-b border-gray-100">
            <tr>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Matière</th>
              <th className="px-6 py-4">Statut</th>
              <th className="px-6 py-4">Justification</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {attendances.map((att) => (
              <tr key={att.id} className="hover:bg-gray-50/50 transition">
                <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                  {new Date(att.date).toLocaleDateString("fr-FR", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </td>
                <td className="px-6 py-4 font-medium text-jp-ink">
                  {att.assignment.subject.name}
                </td>
                <td className="px-6 py-4">
                  {att.status === "ABSENT" && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                      <XCircle size={14} /> Absent
                    </span>
                  )}
                  {att.status === "LATE" && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                      <Clock size={14} /> Retard
                    </span>
                  )}
                  {att.status === "EXCUSED" && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                      <CheckCircle2 size={14} /> Excusé
                    </span>
                  )}
                </td>
                <td className="px-6 py-4">
                  {att.justificationStatus === "PENDING" ? (
                    <span className="flex items-center gap-1.5 text-amber-600 text-xs font-semibold bg-amber-50 px-2 py-1 rounded-lg w-max">
                      <Clock size={14} /> En attente de validation
                    </span>
                  ) : att.justificationStatus === "APPROVED" ? (
                    <span className="flex items-center gap-1.5 text-green-600 text-xs font-semibold bg-green-50 px-2 py-1 rounded-lg w-max">
                      <CheckCircle2 size={14} /> Validée
                    </span>
                  ) : att.justificationStatus === "REJECTED" ? (
                     <div className="flex flex-col gap-2">
                       <span className="flex items-center gap-1.5 text-red-600 text-xs font-semibold bg-red-50 px-2 py-1 rounded-lg w-max">
                         <XCircle size={14} /> Rejetée
                       </span>
                       <button onClick={() => setJustifyingId(att.id)} className="text-xs text-jp-primary hover:underline font-medium text-left">
                         Soumettre à nouveau
                       </button>
                     </div>
                  ) : att.status === "ABSENT" ? (
                    <button 
                      onClick={() => setJustifyingId(att.id)}
                      className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                    >
                      <FileText size={14} /> Justifier
                    </button>
                  ) : (
                    <span className="text-gray-400 text-xs">-</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal de justification */}
      {justifyingId && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-lg shadow-2xl relative">
            <button 
              onClick={() => setJustifyingId(null)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500"
            >
              ✕
            </button>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                <AlertCircle size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-jp-ink font-outfit">Justifier l'absence</h3>
                <p className="text-sm text-gray-500">Votre justification sera envoyée à l'administration.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Motif (Obligatoire)</label>
                <textarea 
                  value={motif}
                  onChange={(e) => setMotif(e.target.value)}
                  placeholder="Ex: Maladie, rendez-vous médical..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jp-primary/20 outline-none min-h-[100px] resize-none"
                  required
                />
              </div>
              
              <div className="flex justify-end gap-3 mt-6">
                <button 
                  type="button"
                  onClick={() => setJustifyingId(null)}
                  className="px-5 py-2.5 rounded-xl font-semibold text-gray-600 hover:bg-gray-100 transition"
                >
                  Annuler
                </button>
                <button 
                  type="submit"
                  disabled={loading || !motif.trim()}
                  className="px-5 py-2.5 rounded-xl font-semibold bg-jp-primary text-white hover:bg-jp-primaryLight transition disabled:opacity-50"
                >
                  {loading ? "Envoi..." : "Soumettre à validation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
