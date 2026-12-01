"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";

type Props = {
  records: any[];
};

export default function StudentDisciplineClient({ records }: Props) {
  if (records.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
        <span className="text-4xl mb-4 block">✨</span>
        <h3 className="text-xl font-bold font-outfit text-jp-ink mb-2">Aucun signalement</h3>
        <p className="text-gray-500">Votre dossier disciplinaire est vierge. Continuez comme ça !</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
      <div className="space-y-4">
        {records.map((r: any) => (
          <div key={r.id} className="flex gap-4 p-5 border border-gray-100 rounded-2xl hover:shadow-sm transition bg-white">
            <div className={`w-14 h-14 rounded-full flex flex-col items-center justify-center shrink-0 ${r.type === 'POSITIVE' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
              {r.type === 'POSITIVE' ? <CheckCircle2 size={28} /> : <AlertCircle size={28} />}
            </div>
            <div className="flex-1">
              <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-2 gap-2">
                <div>
                  <h4 className="font-bold text-jp-ink text-lg">{r.subject?.name || "Général"}</h4>
                  <p className="text-xs font-semibold text-gray-500 uppercase">
                    Par {r.teacher.user.firstName} {r.teacher.user.lastName}
                  </p>
                </div>
                <span className="text-sm font-medium text-gray-500 bg-gray-50 px-3 py-1 rounded-lg w-fit">
                  {new Date(r.date).toLocaleDateString("fr-FR", { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </div>
              <p className="text-gray-700 bg-gray-50/50 p-4 rounded-xl text-sm border border-gray-100 leading-relaxed">
                {r.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
