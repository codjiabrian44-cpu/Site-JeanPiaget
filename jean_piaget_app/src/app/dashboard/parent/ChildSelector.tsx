"use client";

import { useRouter } from "next/navigation";
import { Users } from "lucide-react";

type Child = {
  id: string;
  name: string;
};

export default function ChildSelector({ childrenOptions, currentId }: { childrenOptions: Child[], currentId: string }) {
  const router = useRouter();

  if (childrenOptions.length <= 1) return null;

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newId = e.target.value;
    // 1. Sauvegarder le choix dans un cookie qui survit à la navigation globale
    document.cookie = `selectedChildId=${newId}; path=/; max-age=31536000`; // Expire dans 1 an
    // 2. Rafraîchir la page courante pour que les Server Components récupèrent la nouvelle donnée
    router.refresh();
  };

  return (
    <div className="mb-6 p-6 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
          <Users size={20} />
        </div>
        <div>
          <h3 className="font-bold text-jp-ink">Profil consulté</h3>
          <p className="text-xs text-gray-500">Vous avez plusieurs enfants inscrits. Sélectionnez l'enfant à afficher.</p>
        </div>
      </div>
      
      <select 
        value={currentId}
        onChange={handleChange}
        className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm font-semibold text-jp-ink outline-none focus:ring-2 focus:ring-jp-primary/20 transition cursor-pointer"
      >
        {childrenOptions.map(c => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>
    </div>
  );
}
