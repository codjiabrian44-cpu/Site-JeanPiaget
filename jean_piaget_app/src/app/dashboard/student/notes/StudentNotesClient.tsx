"use client";

import { BookOpen } from "lucide-react";

type SubjectData = {
  name: string;
  int1: number | string;
  int2: number | string;
  int3: number | string;
  int4: number | string;
  dev1: number | string;
  dev2: number | string;
  average: number | string;
};

export default function StudentNotesClient({ subjects }: { subjects: SubjectData[] }) {
  if (subjects.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
        <span className="text-4xl mb-4 block">📭</span>
        <h3 className="text-xl font-bold font-outfit text-jp-ink mb-2">Aucune note pour le moment</h3>
        <p className="text-gray-500">Vos professeurs n'ont pas encore saisi de notes pour ce trimestre.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase font-semibold border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 w-64 border-r border-gray-100">Matière</th>
              <th className="px-3 py-4 text-center border-r border-gray-100" colSpan={4}>Interrogations (Moyenne)</th>
              <th className="px-3 py-4 text-center border-r border-gray-100 bg-blue-50/30" colSpan={2}>Devoirs</th>
              <th className="px-6 py-4 text-center text-jp-primary">Moyenne Matière</th>
            </tr>
            <tr className="border-b border-gray-200">
              <th className="border-r border-gray-100"></th>
              <th className="px-3 py-2 text-center font-medium text-gray-400">Int 1</th>
              <th className="px-3 py-2 text-center font-medium text-gray-400">Int 2</th>
              <th className="px-3 py-2 text-center font-medium text-gray-400">Int 3</th>
              <th className="px-3 py-2 text-center font-medium text-gray-400 border-r border-gray-100">Int 4</th>
              <th className="px-3 py-2 text-center font-medium text-gray-400 bg-blue-50/30">Dev 1</th>
              <th className="px-3 py-2 text-center font-medium text-gray-400 bg-blue-50/30 border-r border-gray-100">Dev 2</th>
              <th></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {subjects.map((subj, idx) => {
              const avgNum = typeof subj.average === 'number' ? subj.average : null;
              const avgColor = avgNum === null ? "text-gray-400" : (avgNum >= 14 ? "text-jp-green" : avgNum >= 10 ? "text-jp-primary" : "text-jp-red");
              const avgBg = avgNum === null ? "bg-gray-50" : (avgNum >= 14 ? "bg-green-50" : avgNum >= 10 ? "bg-blue-50" : "bg-red-50");

              return (
                <tr key={idx} className="hover:bg-gray-50/50 transition">
                  <td className="px-6 py-4 border-r border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500">
                        <BookOpen size={14} />
                      </div>
                      <span className="font-bold text-jp-ink">{subj.name}</span>
                    </div>
                  </td>
                  <td className="px-3 py-4 text-center font-medium text-gray-600">{subj.int1}</td>
                  <td className="px-3 py-4 text-center font-medium text-gray-600">{subj.int2}</td>
                  <td className="px-3 py-4 text-center font-medium text-gray-600">{subj.int3}</td>
                  <td className="px-3 py-4 text-center font-medium text-gray-600 border-r border-gray-100">{subj.int4}</td>
                  
                  <td className="px-3 py-4 text-center font-medium text-gray-800 bg-blue-50/10">{subj.dev1}</td>
                  <td className="px-3 py-4 text-center font-medium text-gray-800 bg-blue-50/10 border-r border-gray-100">{subj.dev2}</td>
                  
                  <td className="px-6 py-4 text-center">
                    <span className={`px-4 py-1.5 rounded-xl font-bold text-lg ${avgColor} ${avgBg}`}>
                      {subj.average}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
