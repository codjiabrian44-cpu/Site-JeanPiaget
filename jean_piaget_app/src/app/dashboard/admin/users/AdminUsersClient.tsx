"use client";

import { useState } from "react";
import { createUser, deleteUser, updateParentStudents } from "./actions";
import { UserPlus, Trash2, ShieldAlert, Edit2, X, Search, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AdminUsersClient({ users, classes, students }: { users: any[]; classes: any[]; students: any[] }) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: "STUDENT",
    classId: "",
    studentIds: [] as string[]
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // État pour l'édition d'un parent
  const [editingParent, setEditingParent] = useState<any>(null);
  const [editStudentIds, setEditStudentIds] = useState<string[]>([]);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg("");
    try {
      if (formData.role === "STUDENT" && !formData.classId) {
        throw new Error("Veuillez sélectionner une classe pour cet élève.");
      }
      if (formData.role === "PARENT" && formData.studentIds.length === 0) {
        throw new Error("Veuillez rattacher au moins un élève à ce parent.");
      }
      await createUser(formData);
      setFormData({ firstName: "", lastName: "", email: "", password: "", role: "STUDENT", classId: "", studentIds: [] });
    } catch (err: any) {
      setErrorMsg(err.message || "Erreur lors de la création");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (userId: string) => {
    if (!confirm("Voulez-vous vraiment supprimer cet utilisateur et toutes ses données associées ?")) return;
    try {
      await deleteUser(userId);
    } catch (err: any) {
      alert(err.message || "Erreur lors de la suppression");
    }
  };

  const handleEditSave = async () => {
    if (!editingParent) return;
    setIsSavingEdit(true);
    try {
      await updateParentStudents(editingParent.id, editStudentIds);
      setEditingParent(null);
    } catch (err: any) {
      alert(err.message || "Erreur lors de la mise à jour");
    } finally {
      setIsSavingEdit(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Formulaire de création */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold font-outfit text-jp-ink mb-6 flex items-center gap-2">
          <UserPlus size={24} className="text-jp-primary" />
          Créer un nouvel utilisateur
        </h2>
        {errorMsg && <p className="text-red-500 mb-4 bg-red-50 p-3 rounded-xl">{errorMsg}</p>}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
            <input required type="text" value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-jp-primary/20" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
            <input required type="text" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-jp-primary/20" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-jp-primary/20" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
            <input required type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-jp-primary/20" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rôle</label>
            <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-jp-primary/20">
              <option value="STUDENT">Élève</option>
              <option value="TEACHER">Professeur</option>
              <option value="PARENT">Parent</option>
              <option value="ADMIN">Administrateur</option>
            </select>
          </div>
          
          {formData.role === "STUDENT" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Classe</label>
              <select value={formData.classId} onChange={e => setFormData({...formData, classId: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-jp-primary/20">
                <option value="">Sélectionner...</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}

          {formData.role === "PARENT" && (
            <div className="lg:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-2">Rechercher et rattacher des élèves</label>
              <StudentSelector 
                allStudents={students} 
                selectedIds={formData.studentIds} 
                onChange={(ids) => setFormData({...formData, studentIds: ids})} 
              />
            </div>
          )}

          <div className="lg:col-span-3 flex justify-end mt-2">
            <button disabled={isSubmitting} type="submit" className="bg-jp-primary text-white rounded-xl px-8 py-3 font-semibold hover:bg-jp-primaryLight transition shadow-md flex items-center gap-2">
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              {isSubmitting ? "Création..." : "Ajouter l'utilisateur"}
            </button>
          </div>
        </form>
      </div>

      {/* Liste des utilisateurs */}
      <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 className="font-bold font-outfit text-jp-ink">Liste des comptes existants</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white text-gray-400 font-semibold uppercase text-xs">
              <tr>
                <th className="px-6 py-4">Nom</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Rôle</th>
                <th className="px-6 py-4">Détails (Enfants)</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 font-medium text-jp-ink">{u.lastName} {u.firstName}</td>
                  <td className="px-6 py-4 text-gray-500">{u.email}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-md text-xs font-semibold 
                      ${u.role === 'ADMIN' ? 'bg-red-100 text-red-700' : 
                        u.role === 'TEACHER' ? 'bg-green-100 text-green-700' : 
                        u.role === 'STUDENT' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-xs">
                    {u.role === "PARENT" && u.parentProfile?.students && (
                      <div className="flex flex-wrap gap-1">
                        {u.parentProfile.students.length > 0 ? (
                          u.parentProfile.students.map((s: any) => (
                            <span key={s.id} className="bg-white border border-gray-200 px-2 py-1 rounded">
                              {s.user.firstName} ({s.class?.name})
                            </span>
                          ))
                        ) : (
                          <span className="text-orange-400 font-medium">Aucun enfant</span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {u.role !== "ADMIN" ? (
                      <div className="flex items-center justify-end gap-3">
                        {u.role === "PARENT" && (
                          <button 
                            onClick={() => {
                              setEditingParent(u);
                              setEditStudentIds(u.parentProfile?.students?.map((s: any) => s.id) || []);
                            }} 
                            className="text-jp-primary hover:text-jp-primaryLight transition" title="Éditer les enfants"
                          >
                            <Edit2 size={16} />
                          </button>
                        )}
                        <button onClick={() => handleDelete(u.id)} className="text-red-400 hover:text-red-600 transition" title="Supprimer">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ) : (
                       <span title="Admin protégé" className="inline-block">
                         <ShieldAlert size={18} className="text-gray-300 inline-block" />
                       </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL EDITION PARENT */}
      <AnimatePresence>
        {editingParent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-jp-ink/40 backdrop-blur-sm"
              onClick={() => setEditingParent(null)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl shadow-xl w-full max-w-2xl relative z-10 overflow-hidden border border-white/20"
            >
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-xl font-bold text-jp-ink font-outfit">
                  Gérer les enfants de {editingParent.firstName} {editingParent.lastName}
                </h3>
                <button onClick={() => setEditingParent(null)} className="text-gray-400 hover:text-gray-600 transition">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <StudentSelector 
                  allStudents={students} 
                  selectedIds={editStudentIds} 
                  onChange={setEditStudentIds} 
                />
                <button 
                  onClick={handleEditSave}
                  disabled={isSavingEdit}
                  className="w-full mt-4 bg-jp-primary hover:bg-jp-primaryLight text-white font-semibold py-3 rounded-xl transition flex justify-center items-center gap-2"
                >
                  {isSavingEdit ? <Loader2 size={18} className="animate-spin" /> : "Sauvegarder les modifications"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

// --- SOUS-COMPOSANT SELECTEUR D'ELEVE AVEC AUTOCOMPLETION ---
function StudentSelector({ allStudents, selectedIds, onChange }: { allStudents: any[], selectedIds: string[], onChange: (ids: string[]) => void }) {
  const [search, setSearch] = useState("");

  const filteredStudents = search.trim() === "" 
    ? [] 
    : allStudents.filter(s => {
        const fullName = `${s.user.firstName} ${s.user.lastName}`.toLowerCase();
        return fullName.includes(search.toLowerCase()) && !selectedIds.includes(s.id);
      }).slice(0, 5); // Limiter à 5 résultats pour la complétion

  const selectedStudentsObjects = allStudents.filter(s => selectedIds.includes(s.id));

  const addStudent = (id: string) => {
    onChange([...selectedIds, id]);
    setSearch("");
  };

  const removeStudent = (id: string) => {
    onChange(selectedIds.filter(sid => sid !== id));
  };

  return (
    <div className="space-y-4">
      {/* Barre de recherche */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search size={16} className="text-gray-400" />
        </div>
        <input 
          type="text" 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Taper le nom d'un élève existant..."
          className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-jp-primary/20"
        />
        
        {/* Résultats d'autocomplétion */}
        {search.trim() !== "" && (
          <div className="absolute z-20 top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-lg overflow-hidden">
            {filteredStudents.length > 0 ? (
              filteredStudents.map(s => (
                <button 
                  key={s.id}
                  type="button"
                  onClick={() => addStudent(s.id)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-50 last:border-0 flex justify-between items-center transition"
                >
                  <span className="font-medium text-jp-ink text-sm">{s.user.lastName} {s.user.firstName}</span>
                  <span className="text-xs text-jp-primary bg-blue-50 px-2 py-1 rounded-md">{s.class?.name}</span>
                </button>
              ))
            ) : (
              <div className="px-4 py-3 text-sm text-gray-500 italic">Aucun élève trouvé ou déjà sélectionné.</div>
            )}
          </div>
        )}
      </div>

      {/* Liste des sélectionnés */}
      <div className="bg-gray-50/50 border border-gray-200 rounded-xl p-4 min-h-[100px]">
        {selectedStudentsObjects.length === 0 ? (
          <p className="text-sm text-gray-400 italic text-center py-4">Aucun élève rattaché pour le moment.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            <AnimatePresence>
              {selectedStudentsObjects.map(s => (
                <motion.div 
                  initial={{ scale: 0.8, opacity: 0 }} 
                  animate={{ scale: 1, opacity: 1 }} 
                  exit={{ scale: 0.8, opacity: 0 }}
                  key={s.id} 
                  className="bg-white border border-gray-200 px-3 py-1.5 rounded-lg flex items-center gap-2 shadow-sm"
                >
                  <span className="text-sm font-medium text-jp-ink">{s.user.lastName} {s.user.firstName}</span>
                  <span className="text-xs text-gray-400">({s.class?.name})</span>
                  <button 
                    type="button"
                    onClick={() => removeStudent(s.id)} 
                    className="ml-1 text-gray-400 hover:text-red-500 transition"
                  >
                    <X size={14} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
