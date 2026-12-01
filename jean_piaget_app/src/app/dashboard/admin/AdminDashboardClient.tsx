"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { createClass, deleteClass, createSubject, setCoefficient, deleteCoefficient, createAssignment, deleteAssignment, closeCurrentTerm } from "./actions";
import { Trash2, Plus, Save, AlertTriangle, Settings } from "lucide-react";

type Props = {
  levels: any[];
  tracks: any[];
  classes: any[];
  subjects: any[];
  coefficients: any[];
  teachers: any[];
};

export default function AdminDashboardClient({ levels, tracks, classes, subjects, coefficients, teachers }: Props) {
  const [activeTab, setActiveTab] = useState<"CLASSES" | "MATIERES" | "PROFS">("CLASSES");

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden min-h-[600px] flex flex-col">
      {/* TABS */}
      <div className="flex border-b border-gray-100 bg-gray-50/50 p-2 gap-2">
        <TabButton active={activeTab === "CLASSES"} onClick={() => setActiveTab("CLASSES")} icon="🏫" label="Niveaux & Classes" />
        <TabButton active={activeTab === "MATIERES"} onClick={() => setActiveTab("MATIERES")} icon="📚" label="Matières & Coeffs" />
        <TabButton active={activeTab === "PROFS"} onClick={() => setActiveTab("PROFS")} icon="👨‍🏫" label="Professeurs & Affectations" />
        <TabButton active={activeTab === "PARAMETRES" as any} onClick={() => setActiveTab("PARAMETRES" as any)} icon="⚙️" label="Paramètres" />
      </div>

      <div className="p-6 flex-1">
        {activeTab === "CLASSES" && <ClassesView levels={levels} tracks={tracks} classes={classes} />}
        {activeTab === "MATIERES" && <SubjectsView levels={levels} tracks={tracks} subjects={subjects} coefficients={coefficients} />}
        {activeTab === "PROFS" && <TeachersView teachers={teachers} subjects={subjects} classes={classes} />}
        {activeTab === "PARAMETRES" as any && <SettingsView />}
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: string, label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
        active ? "bg-white text-jp-primary shadow-sm border border-gray-200" : "text-gray-500 hover:text-gray-700 hover:bg-white/50"
      }`}
    >
      <span className="text-lg">{icon}</span>
      {label}
    </button>
  );
}

// --- CLASSES VIEW ---
function ClassesView({ levels, tracks, classes }: any) {
  const [name, setName] = useState("");
  const [levelId, setLevelId] = useState("");
  const [trackId, setTrackId] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !levelId) return alert("Veuillez remplir les champs.");
    try {
      await createClass({ name, levelId, trackId: trackId || null });
      setName(""); setLevelId(""); setTrackId("");
    } catch (err: any) {
      alert(err.message);
    }
  };

  const selectedLevel = levels.find((l: any) => l.id === levelId);
  const showTrack = selectedLevel?.cycle === "LYCEE";

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <form onSubmit={handleCreate} className="bg-gray-50 p-6 rounded-2xl border border-gray-100 flex flex-wrap gap-4 items-end">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Niveau</label>
          <select value={levelId} onChange={e => setLevelId(e.target.value)} className="bg-white border border-gray-200 rounded-lg p-2.5 text-sm w-40">
            <option value="">Sélectionner</option>
            {levels.map((l: any) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </div>
        
        {showTrack && (
          <motion.div initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: "auto" }}>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Série</label>
            <select value={trackId} onChange={e => setTrackId(e.target.value)} className="bg-white border border-gray-200 rounded-lg p-2.5 text-sm w-32">
              <option value="">Optionnelle</option>
              {tracks.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </motion.div>
        )}

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Nom de classe</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Ex: 6e A" className="bg-white border border-gray-200 rounded-lg p-2.5 text-sm w-48" />
        </div>

        <button type="submit" className="bg-jp-primary text-white rounded-lg px-5 py-2.5 text-sm font-semibold flex items-center gap-2 hover:bg-jp-primaryLight transition">
          <Plus size={16} /> Ajouter
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {levels.map((level: any) => {
          const levelClasses = classes.filter((c: any) => c.levelId === level.id);
          if (levelClasses.length === 0) return null;
          
          return (
            <div key={level.id} className="border border-gray-100 rounded-2xl p-5 shadow-sm">
              <h3 className="font-outfit font-bold text-lg mb-4 text-jp-ink flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-jp-green"></span>
                Niveau {level.name}
              </h3>
              <div className="space-y-2">
                {levelClasses.map((cls: any) => (
                  <div key={cls.id} className="flex justify-between items-center bg-gray-50 px-4 py-2.5 rounded-xl group hover:bg-white hover:border-gray-200 border border-transparent transition">
                    <span className="font-medium text-sm">{cls.name} {cls.track ? `(Série ${cls.track.name})` : ''}</span>
                    <button onClick={async () => {
                      if (!confirm("Voulez-vous vraiment supprimer cette classe ?")) return;
                      try {
                        await deleteClass(cls.id);
                      } catch (err: any) {
                        alert(err.message);
                      }
                    }} className="text-gray-400 hover:text-jp-red opacity-0 group-hover:opacity-100 transition">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// --- SUBJECTS & COEFFICIENTS VIEW ---
function SubjectsView({ levels, tracks, subjects, coefficients }: any) {
  const [newSubj, setNewSubj] = useState("");

  const handleCreateSubj = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubj) return;
    try {
      await createSubject(newSubj);
      setNewSubj("");
    } catch (err: any) { alert(err.message); }
  };

  // Build matrix columns: College levels, then Lycee level+tracks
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
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <form onSubmit={handleCreateSubj} className="flex gap-4">
        <input type="text" value={newSubj} onChange={e => setNewSubj(e.target.value)} placeholder="Nouvelle matière (ex: Philosophie)" className="border border-gray-200 rounded-lg p-2.5 text-sm w-64" />
        <button type="submit" className="bg-jp-primary text-white rounded-lg px-5 py-2.5 text-sm font-semibold flex items-center gap-2">
          <Plus size={16} /> Créer
        </button>
      </form>

      <div className="overflow-x-auto border border-gray-200 rounded-2xl shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase font-semibold">
            <tr>
              <th className="px-6 py-4">Matière</th>
              {cols.map(c => <th key={c.id} className="px-4 py-4 text-center">{c.label}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {subjects.map((sub: any) => (
              <tr key={sub.id} className="hover:bg-gray-50/50">
                <td className="px-6 py-4 font-medium text-jp-ink whitespace-nowrap">{sub.name}</td>
                {cols.map(c => (
                  <td key={c.id} className="px-4 py-3 text-center">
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

  const handleSave = async () => {
    if (val === "") {
      if (!existing) return;
      if (!confirm("Supprimer ce coefficient ?")) return;
      try {
        await deleteCoefficient(subjectId, levelId, trackId);
        return;
      } catch (err: any) { return alert(err.message); }
    }

    const num = parseFloat(val);
    if (isNaN(num) || num < 0) return alert("Valeur invalide");
    try {
      await setCoefficient(subjectId, levelId, trackId, num);
    } catch (err: any) { alert(err.message); }
  };

  return (
    <div className="flex items-center justify-center gap-1 group">
      <input 
        type="number" step="0.5" min="0" value={val} onChange={e => setVal(e.target.value)}
        className="w-12 p-1 text-center border border-transparent rounded bg-transparent focus:bg-white focus:border-gray-300 hover:border-gray-200 transition"
        placeholder="-"
      />
      <button onClick={handleSave} className="text-jp-primary opacity-0 group-hover:opacity-100 transition p-1 hover:bg-jp-primary/10 rounded" title="Sauvegarder / Supprimer si vide">
        {val === "" && existing ? <Trash2 size={14} className="text-red-400" /> : <Save size={14} />}
      </button>
    </div>
  );
}

// --- TEACHERS VIEW ---
function TeachersView({ teachers, subjects, classes }: any) {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {teachers.map((prof: any) => (
        <div key={prof.id} className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm flex flex-col md:flex-row gap-6">
          <div className="md:w-1/3">
            <h3 className="font-outfit font-bold text-xl text-jp-ink">{prof.user.firstName} {prof.user.lastName}</h3>
            <p className="text-gray-500 text-sm mt-1">{prof.user.email}</p>
            <div className="mt-4">
              <AssignmentForm teacherId={prof.id} subjects={subjects} classes={classes} />
            </div>
          </div>
          <div className="md:w-2/3 border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6">
            <h4 className="text-sm font-semibold text-gray-400 uppercase mb-3">Affectations Actuelles</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {prof.assignments.length === 0 ? (
                <p className="text-sm text-gray-400 italic">Aucune affectation.</p>
              ) : (
                prof.assignments.map((ass: any) => (
                  <div key={ass.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-xl group border border-transparent hover:border-gray-200">
                    <div>
                      <p className="font-semibold text-sm text-jp-ink">{ass.subject.name}</p>
                      <p className="text-xs text-gray-500">Classe : {ass.class.name}</p>
                    </div>
                    <button onClick={async () => {
                      if (confirm("Supprimer cette affectation ?")) {
                        try {
                          await deleteAssignment(ass.id);
                        } catch (err: any) {
                          alert(err.message);
                        }
                      }
                    }} className="text-gray-400 hover:text-jp-red opacity-0 group-hover:opacity-100 transition p-2">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function AssignmentForm({ teacherId, subjects, classes }: any) {
  const [subjectId, setSubjectId] = useState("");
  const [classId, setClassId] = useState("");

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId || !classId) return;
    try {
      await createAssignment(teacherId, subjectId, classId);
      setSubjectId(""); setClassId("");
    } catch (err: any) { alert(err.message); }
  };

  return (
    <form onSubmit={handleAssign} className="space-y-3 bg-gray-50 p-4 rounded-xl border border-gray-100">
      <h5 className="text-xs font-semibold text-gray-500 uppercase">Nouvelle affectation</h5>
      <select value={subjectId} onChange={e => setSubjectId(e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg p-2 text-sm">
        <option value="">Sélectionner matière</option>
        {subjects.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      <select value={classId} onChange={e => setClassId(e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg p-2 text-sm">
        <option value="">Sélectionner classe</option>
        {classes.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <button type="submit" className="w-full bg-jp-primary text-white rounded-lg py-2 text-sm font-semibold hover:bg-jp-primaryLight transition">
        Affecter
      </button>
    </form>
  );
}

// --- SETTINGS VIEW ---
function SettingsView() {
  const [isClosing, setIsClosing] = useState(false);

  const handleCloseTerm = async () => {
    if (!confirm("⚠️ ATTENTION : Clôturer le trimestre désactivera le trimestre actuel et activera automatiquement le suivant. Les professeurs ne pourront plus modifier les notes du trimestre clôturé. Continuer ?")) return;
    
    setIsClosing(true);
    try {
      const res = await closeCurrentTerm();
      if (res.nextTermActivated) {
        alert("Trimestre clôturé avec succès. Le trimestre suivant a été activé !");
      } else {
        alert("Trimestre clôturé avec succès. Aucun trimestre suivant trouvé pour cette année académique.");
      }
    } catch (err: any) {
      alert(err.message || "Erreur lors de la clôture.");
    } finally {
      setIsClosing(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-red-50 border border-red-100 rounded-2xl p-6">
        <h3 className="font-outfit font-bold text-xl text-red-700 flex items-center gap-2 mb-2">
          <AlertTriangle size={24} />
          Zone Dangereuse
        </h3>
        <p className="text-red-600/80 mb-6 text-sm">
          Ces actions affectent l'ensemble de l'établissement. Procédez avec prudence.
        </p>

        <div className="bg-white p-5 rounded-xl border border-red-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h4 className="font-bold text-jp-ink">Clôturer le trimestre en cours</h4>
            <p className="text-sm text-gray-500 mt-1">Gèle les notes actuelles et bascule toute l'école sur le trimestre suivant.</p>
          </div>
          <button 
            onClick={handleCloseTerm}
            disabled={isClosing}
            className="bg-red-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-red-700 transition shadow-lg shadow-red-600/20 disabled:opacity-50 whitespace-nowrap"
          >
            {isClosing ? "Clôture en cours..." : "Clôturer le trimestre"}
          </button>
        </div>
      </div>
    </div>
  );
}

