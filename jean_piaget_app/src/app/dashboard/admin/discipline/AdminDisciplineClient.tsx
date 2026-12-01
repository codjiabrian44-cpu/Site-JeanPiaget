"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Search } from "lucide-react";

type Props = {
  classes: any[];
  records: any[];
};

export default function AdminDisciplineClient({ classes, records }: Props) {
  const [classId, setClassId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredRecords = records.filter((r: any) => {
    const matchClass = classId ? r.student.class?.id === classId : true;
    const matchSearch = searchTerm 
      ? `${r.student.user.firstName} ${r.student.user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
      : true;
    return matchClass && matchSearch;
  });

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 min-h-[600px] flex flex-col">
      
      {/* HEADER : Filtres */}
      <div className="flex flex-wrap gap-4 items-end mb-8 bg-gray-50 p-6 rounded-2xl border border-gray-100">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Filtrer par classe</label>
          <select 
            value={classId} 
            onChange={(e) => setClassId(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jp-primary/20 outline-none transition"
          >
            <option value="">Toutes les classes</option>
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="flex-1 min-w-[200px] relative">
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Rechercher un élève</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Nom ou prénom..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-jp-primary/20 outline-none transition"
            />
          </div>
        </div>
      </div>

      {/* TABLEAU DES SIGNALEMENTS */}
      <div className="flex-1 overflow-x-auto border border-gray-200 rounded-2xl">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase font-semibold">
            <tr>
              <th className="px-6 py-4">Élève</th>
              <th className="px-6 py-4">Classe</th>
              <th className="px-6 py-4">Type</th>
              <th className="px-6 py-4">Professeur & Matière</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4 w-1/3">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredRecords.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                  Aucun signalement ne correspond à vos critères.
                </td>
              </tr>
            ) : (
              filteredRecords.map((r: any) => (
                <tr key={r.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 font-bold text-jp-ink">
                    {r.student.user.lastName} {r.student.user.firstName}
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-600">
                    {r.student.class?.name || "-"}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1.5 rounded-lg flex items-center gap-2 text-xs font-bold w-fit
                      ${r.type === 'POSITIVE' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}
                    >
                      {r.type === 'POSITIVE' ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                      {r.type === 'POSITIVE' ? 'Positif' : 'Négatif'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    <div>{r.teacher.user.lastName} {r.teacher.user.firstName}</div>
                    <div className="text-xs text-gray-400">{r.subject?.name || "Général"}</div>
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {new Date(r.date).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-6 py-4 text-gray-600 text-xs">
                    {r.description}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}
