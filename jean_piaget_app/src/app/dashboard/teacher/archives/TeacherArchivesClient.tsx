"use client";

import { useState } from "react";
import { Upload, FileText, Trash2, Loader2 } from "lucide-react";
import { uploadArchive, deleteArchive } from "./actions";

export default function TeacherArchivesClient({ assignments, archives }: { assignments: any[], archives: any[] }) {
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState("");
  const [year, setYear] = useState("2024-2025");
  const [assignmentId, setAssignmentId] = useState(assignments[0]?.id || "");
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title || !year || !assignmentId) return;

    setLoading(true);
    try {
      const selectedAssignment = assignments.find(a => a.id === assignmentId);
      
      const formData = new FormData();
      formData.append("title", title);
      formData.append("year", year);
      formData.append("classId", selectedAssignment.classId);
      formData.append("subjectId", selectedAssignment.subjectId);
      formData.append("file", file);

      await uploadArchive(formData);
      
      // Reset
      setTitle("");
      setFile(null);
      
      // The file input doesn't reset automatically via state
      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
    } catch (err: any) {
      alert(err.message || "Erreur lors de l'upload");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Voulez-vous vraiment supprimer ce document ?")) return;
    setDeleteLoading(id);
    try {
      await deleteArchive(id);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setDeleteLoading(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Upload Form */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sticky top-6">
          <h3 className="text-lg font-bold font-outfit text-jp-ink mb-6 flex items-center gap-2">
            <Upload className="text-jp-primary" size={20} /> Nouveau Document
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Titre du document</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Examen Blanc Mathématiques"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-jp-primary/20 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Classe & Matière</label>
              <select 
                value={assignmentId}
                onChange={(e) => setAssignmentId(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-jp-primary/20 outline-none"
                required
              >
                {assignments.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.class.name} - {a.subject.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Année de l'épreuve</label>
              <input 
                type="text" 
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="Ex: 2023-2024"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-jp-primary/20 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Fichier PDF</label>
              <input 
                id="file-upload"
                type="file" 
                accept="application/pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-jp-primary/10 file:text-jp-primary hover:file:bg-jp-primary/20 file:transition-colors cursor-pointer"
                required
              />
            </div>

            <button 
              type="submit" 
              disabled={loading || !file}
              className="w-full mt-6 bg-jp-primary hover:bg-jp-primaryLight text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-jp-primary/30 transition-all flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                "Téléverser"
              )}
            </button>
          </form>
        </div>
      </div>

      {/* List of Archives */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-lg font-bold font-outfit text-jp-ink">Vos Documents Partagés</h3>
            <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-bold">
              {archives.length} Fichiers
            </span>
          </div>
          
          {archives.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <FileText size={48} className="mx-auto text-gray-300 mb-4" />
              <p>Aucun document téléversé pour le moment.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {archives.map(archive => (
                <div key={archive.id} className="p-6 flex items-center justify-between hover:bg-gray-50 transition">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center text-red-500 shrink-0">
                      <FileText size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-jp-ink">{archive.title}</h4>
                      <p className="text-sm text-gray-500 mt-0.5">
                        {archive.class.name} • {archive.subject.name} • {archive.year}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <a 
                      href={archive.fileUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-jp-primary hover:underline"
                    >
                      Voir
                    </a>
                    <button 
                      onClick={() => handleDelete(archive.id)}
                      disabled={deleteLoading === archive.id}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition disabled:opacity-50"
                      title="Supprimer"
                    >
                      {deleteLoading === archive.id ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
    </div>
  );
}
