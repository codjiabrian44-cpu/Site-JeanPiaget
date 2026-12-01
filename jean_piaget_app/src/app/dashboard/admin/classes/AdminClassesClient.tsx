"use client";

import { useState } from "react";
import { Plus, Book, GraduationCap, Loader2, X, Trash2, Save, Tags } from "lucide-react";
import { createClass, createSubject, createTrack } from "./actions";
import { setCoefficient, deleteCoefficient } from "../actions";
import { motion, AnimatePresence } from "framer-motion";

export default function AdminClassesClient({ levels, tracks, subjects, coefficients }: { levels: any[], tracks: any[], subjects: any[], coefficients: any[] }) {
  const [activeTab, setActiveTab] = useState<"CLASSES" | "SUBJECTS">("CLASSES");
  
  // Modal states
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [isTrackModalOpen, setIsTrackModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Form states
  const [className, setClassName] = useState("");
  const [selectedLevel, setSelectedLevel] = useState(levels[0]?.id || "");
  const [selectedTrack, setSelectedTrack] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [trackName, setTrackName] = useState("");

  const currentLevelObj = levels.find(l => l.id === selectedLevel);
  const isLycee = currentLevelObj?.cycle === "LYCEE";

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await createClass({
        levelId: selectedLevel,
        name: className,
        trackId: isLycee ? selectedTrack : undefined
      });
      setIsClassModalOpen(false);
      setClassName("");
    } catch (err: any) {
      alert(err.message || "Erreur lors de la création");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await createSubject(subjectName);
      setIsSubjectModalOpen(false);
      setSubjectName("");
    } catch (err: any) {
      alert(err.message || "Erreur lors de la création");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await createTrack(trackName);
      setIsTrackModalOpen(false);
      setTrackName("");
    } catch (err: any) {
      alert(err.message || "Erreur lors de la création");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-gray-100">
        <button
          onClick={() => setActiveTab("CLASSES")}
          className={`flex items-center gap-2 px-6 py-4 font-semibold text-sm transition-all ${
            activeTab === "CLASSES"
              ? "text-jp-primary border-b-2 border-jp-primary"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <GraduationCap size={16} /> Niveaux & Classes
        </button>
        <button
          onClick={() => setActiveTab("SUBJECTS")}
          className={`flex items-center gap-2 px-6 py-4 font-semibold text-sm transition-all ${
            activeTab === "SUBJECTS"
              ? "text-jp-primary border-b-2 border-jp-primary"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <Book size={16} /> Matières & Coefficients
        </button>
      </div>

      <div className="p-6">
        {activeTab === "CLASSES" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-jp-ink">Structuration des Niveaux</h2>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setIsTrackModalOpen(true)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition border border-gray-200"
                >
                  <Tags size={16} /> Nouvelle Série
                </button>
                <button 
                  onClick={() => setIsClassModalOpen(true)}
                  className="bg-jp-primary hover:bg-jp-primaryLight text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition"
                >
                  <Plus size={16} /> Nouvelle Classe
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {levels.map(level => (
                <div key={level.id} className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg text-jp-ink">{level.name}</h3>
                    <span className="text-xs font-semibold px-2 py-1 bg-white border border-gray-200 rounded-md text-gray-500">
                      {level.cycle}
                    </span>
                  </div>
                  
                  {level.classes.length === 0 ? (
                    <p className="text-sm text-gray-400 italic">Aucune classe rattachée.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {level.classes.map((c: any) => (
                        <div key={c.id} className="bg-white border border-gray-200 px-3 py-1.5 rounded-lg text-sm font-semibold text-gray-700 shadow-sm flex items-center gap-1">
                          {c.name}
                          {c.track && <span className="text-xs text-jp-primary ml-1">({c.track.name})</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "SUBJECTS" && (
          <SubjectsAndCoefficientsView 
            levels={levels} 
            tracks={tracks} 
            subjects={subjects} 
            coefficients={coefficients}
            onOpenModal={() => setIsSubjectModalOpen(true)}
          />
        )}
      </div>

      {/* MODAL CREATION CLASSE */}
      <AnimatePresence>
        {isClassModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-jp-ink/40 backdrop-blur-sm"
              onClick={() => setIsClassModalOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl shadow-xl w-full max-w-md relative z-10 overflow-hidden border border-white/20"
            >
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-xl font-bold text-jp-ink font-outfit">Ajouter une Classe</h3>
                <button onClick={() => setIsClassModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleCreateClass} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Niveau</label>
                  <select 
                    value={selectedLevel} 
                    onChange={(e) => setSelectedLevel(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-jp-primary/20"
                    required
                  >
                    {levels.map(l => (
                      <option key={l.id} value={l.id}>{l.name} ({l.cycle})</option>
                    ))}
                  </select>
                </div>

                {isLycee && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Série</label>
                    <select 
                      value={selectedTrack} 
                      onChange={(e) => setSelectedTrack(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-jp-primary/20"
                      required={isLycee}
                    >
                      <option value="">Sélectionnez une série...</option>
                      {tracks.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </motion.div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Nom de la classe</label>
                  <input 
                    type="text" 
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    placeholder="Ex: 6e A, Tle C1"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-jp-primary/20"
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={isLoading}
                  className="w-full mt-4 bg-jp-primary hover:bg-jp-primaryLight text-white font-semibold py-3 rounded-xl transition flex justify-center items-center gap-2"
                >
                  {isLoading ? <Loader2 size={18} className="animate-spin" /> : "Créer la classe"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL CREATION MATIERE */}
      <AnimatePresence>
        {isSubjectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-jp-ink/40 backdrop-blur-sm"
              onClick={() => setIsSubjectModalOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl shadow-xl w-full max-w-md relative z-10 overflow-hidden border border-white/20"
            >
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-xl font-bold text-jp-ink font-outfit">Ajouter une Matière</h3>
                <button onClick={() => setIsSubjectModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleCreateSubject} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Nom de la matière</label>
                  <input 
                    type="text" 
                    value={subjectName}
                    onChange={(e) => setSubjectName(e.target.value)}
                    placeholder="Ex: SVT, Philosophie"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-jp-green/20"
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={isLoading}
                  className="w-full mt-4 bg-jp-green hover:bg-emerald-400 text-white font-semibold py-3 rounded-xl transition flex justify-center items-center gap-2"
                >
                  {isLoading ? <Loader2 size={18} className="animate-spin" /> : "Créer la matière"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL CREATION SERIE */}
      <AnimatePresence>
        {isTrackModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-jp-ink/40 backdrop-blur-sm"
              onClick={() => setIsTrackModalOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl shadow-xl w-full max-w-md relative z-10 overflow-hidden border border-white/20"
            >
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-xl font-bold text-jp-ink font-outfit">Ajouter une Série</h3>
                <button onClick={() => setIsTrackModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleCreateTrack} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Nom de la série</label>
                  <input 
                    type="text" 
                    value={trackName}
                    onChange={(e) => setTrackName(e.target.value)}
                    placeholder="Ex: A, B, C, D, G1..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-gray-400/20"
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={isLoading}
                  className="w-full mt-4 bg-gray-800 hover:bg-gray-700 text-white font-semibold py-3 rounded-xl transition flex justify-center items-center gap-2"
                >
                  {isLoading ? <Loader2 size={18} className="animate-spin" /> : "Créer la série"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

// --- SOUS-COMPOSANTS POUR LA MATRICE DES COEFFICIENTS ---

function SubjectsAndCoefficientsView({ levels, tracks, subjects, coefficients, onOpenModal }: any) {
  // Construire les colonnes de la matrice (Collège, puis Lycée avec chaque série)
  const cols: { id: string, label: string, levelId: string, trackId: string | null }[] = [];
  levels.forEach((l: any) => {
    if (l.cycle === "COLLEGE") {
      cols.push({ id: l.id, label: l.name, levelId: l.id, trackId: null });
    } else {
      tracks.forEach((t: any) => {
        cols.push({ id: `${l.id}-${t.id}`, label: `${l.name} ${t.name}`, levelId: l.id, trackId: t.id });
      });
    }
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-jp-ink">Gestion des Matières et Coefficients</h2>
        <button 
          onClick={onOpenModal}
          className="bg-jp-green hover:bg-emerald-400 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition"
        >
          <Plus size={16} /> Nouvelle Matière
        </button>
      </div>

      <div className="overflow-x-auto border border-gray-200 rounded-2xl shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase font-semibold">
            <tr>
              <th className="px-6 py-4 sticky left-0 bg-gray-50 z-10 border-r border-gray-200">Matière</th>
              {cols.map(c => <th key={c.id} className="px-4 py-4 text-center">{c.label}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {subjects.map((sub: any) => (
              <tr key={sub.id} className="hover:bg-gray-50/50">
                <td className="px-6 py-4 font-medium text-jp-ink whitespace-nowrap sticky left-0 bg-white border-r border-gray-200 z-10 shadow-[1px_0_0_0_#f3f4f6]">
                  {sub.name}
                </td>
                {cols.map(c => (
                  <td key={c.id} className="px-4 py-3 text-center min-w-[80px]">
                    <CoefficientCell 
                      subjectId={sub.id} levelId={c.levelId} trackId={c.trackId} 
                      coefficients={coefficients} 
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CoefficientCell({ subjectId, levelId, trackId, coefficients }: any) {
  const existing = coefficients.find((c: any) => c.subjectId === subjectId && c.levelId === levelId && c.trackId === trackId);
  const [val, setVal] = useState(existing ? existing.value.toString() : "");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (val === "") {
        if (!existing) return;
        if (!confirm("Supprimer ce coefficient ?")) return;
        await deleteCoefficient(subjectId, levelId, trackId);
        return;
      }

      const num = parseFloat(val);
      if (isNaN(num) || num < 0) return alert("Valeur invalide");
      await setCoefficient(subjectId, levelId, trackId, num);
    } catch (err: any) { 
      alert(err.message); 
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex items-center justify-center gap-1 group">
      <input 
        type="number" step="0.5" min="0" value={val} onChange={e => setVal(e.target.value)}
        className="w-12 p-1 text-center border border-transparent rounded bg-transparent focus:bg-white focus:border-gray-300 hover:border-gray-200 transition"
        placeholder="-"
      />
      <button onClick={handleSave} disabled={isSaving} className="text-jp-primary opacity-0 group-hover:opacity-100 transition p-1 hover:bg-jp-primary/10 rounded" title="Sauvegarder">
        {isSaving ? <Loader2 size={14} className="animate-spin text-gray-400" /> : (val === "" && existing ? <Trash2 size={14} className="text-red-400" /> : <Save size={14} />)}
      </button>
    </div>
  );
}
