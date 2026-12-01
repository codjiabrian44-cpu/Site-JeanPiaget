"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, Clock, FileText } from "lucide-react";
import { approveJustification, rejectJustification } from "./actions";

export default function AdminAbsencesClient({ pending, history }: { pending: any[], history: any[] }) {
  const [activeTab, setActiveTab] = useState<"PENDING" | "HISTORY">("PENDING");
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleApprove = async (id: string) => {
    setLoadingId(id);
    try {
      await approveJustification(id);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoadingId(null);
    }
  };

  const handleReject = async (id: string) => {
    if (!confirm("Voulez-vous vraiment rejeter ce motif ? L'absence sera maintenue.")) return;
    setLoadingId(id);
    try {
      await rejectJustification(id);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoadingId(null);
    }
  };

  const renderTable = (data: any[], isHistory: boolean) => {
    if (data.length === 0) {
      return (
        <div className="p-12 text-center text-gray-500">
          Aucune donnée à afficher pour le moment.
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase font-semibold border-b border-gray-100">
            <tr>
              <th className="px-6 py-4">Élève</th>
              <th className="px-6 py-4">Classe & Matière</th>
              <th className="px-6 py-4">Date & Motif</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.map((att) => (
              <tr key={att.id} className="hover:bg-gray-50/50 transition">
                <td className="px-6 py-4">
                  <p className="font-bold text-jp-ink">{att.student.user.firstName} {att.student.user.lastName}</p>
                </td>
                <td className="px-6 py-4">
                  <p className="font-semibold text-gray-700">{att.student.class.name}</p>
                  <p className="text-xs text-gray-500">{att.assignment.subject.name}</p>
                </td>
                <td className="px-6 py-4 max-w-xs">
                  <p className="text-xs text-gray-500 font-medium mb-1">
                    {new Date(att.date).toLocaleDateString("fr-FR")}
                  </p>
                  <p className="text-gray-700 bg-gray-100 p-2 rounded-lg text-xs font-inter italic border border-gray-200">
                    "{att.justification}"
                  </p>
                </td>
                <td className="px-6 py-4 text-right">
                  {isHistory ? (
                    att.justificationStatus === "APPROVED" ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                        <CheckCircle2 size={14} /> Validée
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                        <XCircle size={14} /> Rejetée
                      </span>
                    )
                  ) : (
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleReject(att.id)}
                        disabled={loadingId === att.id}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition disabled:opacity-50"
                        title="Rejeter"
                      >
                        <XCircle size={20} />
                      </button>
                      <button 
                        onClick={() => handleApprove(att.id)}
                        disabled={loadingId === att.id}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition disabled:opacity-50"
                        title="Valider (Excuser l'absence)"
                      >
                        <CheckCircle2 size={20} />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-gray-100">
        <button
          onClick={() => setActiveTab("PENDING")}
          className={`flex items-center gap-2 px-6 py-4 font-semibold text-sm transition-all ${
            activeTab === "PENDING"
              ? "text-jp-primary border-b-2 border-jp-primary"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <Clock size={16} /> En attente ({pending.length})
        </button>
        <button
          onClick={() => setActiveTab("HISTORY")}
          className={`flex items-center gap-2 px-6 py-4 font-semibold text-sm transition-all ${
            activeTab === "HISTORY"
              ? "text-jp-primary border-b-2 border-jp-primary"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <FileText size={16} /> Historique ({history.length})
        </button>
      </div>

      {activeTab === "PENDING" ? renderTable(pending, false) : renderTable(history, true)}
    </div>
  );
}
