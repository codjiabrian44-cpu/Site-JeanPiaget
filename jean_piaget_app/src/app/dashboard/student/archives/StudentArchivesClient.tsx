"use client";

import { useState } from "react";
import { FileText, Search, Download } from "lucide-react";
import { motion } from "framer-motion";

export default function StudentArchivesClient({ archives, subjects }: { archives: any[], subjects: string[] }) {
  const [selectedSubject, setSelectedSubject] = useState<string>("TOUTES");
  const [search, setSearch] = useState("");

  const filteredArchives = archives.filter(a => {
    const matchSubject = selectedSubject === "TOUTES" || a.subject.name === selectedSubject;
    const matchSearch = a.title.toLowerCase().includes(search.toLowerCase());
    return matchSubject && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedSubject("TOUTES")}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              selectedSubject === "TOUTES" ? "bg-jp-primary text-white shadow-md shadow-jp-primary/20" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            Toutes
          </button>
          {subjects.map(subject => (
            <button
              key={subject}
              onClick={() => setSelectedSubject(subject)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                selectedSubject === subject ? "bg-jp-primary text-white shadow-md shadow-jp-primary/20" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {subject}
            </button>
          ))}
        </div>
        
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Rechercher une épreuve..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-jp-primary/20 outline-none w-full sm:w-64"
          />
        </div>
      </div>

      {/* Grid */}
      {filteredArchives.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center shadow-sm border border-gray-100">
          <FileText size={64} className="mx-auto text-gray-200 mb-4" />
          <h3 className="text-xl font-bold font-outfit text-jp-ink mb-2">Aucun document trouvé</h3>
          <p className="text-gray-500">Aucune archive ne correspond à vos filtres actuels.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredArchives.map((archive, i) => (
            <motion.div 
              key={archive.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 flex flex-col hover:shadow-md transition-shadow group"
            >
              <div className="w-14 h-14 rounded-2xl bg-jp-primary/10 text-jp-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <FileText size={28} />
              </div>
              
              <div className="flex-1">
                <p className="text-xs font-semibold text-jp-green mb-1">{archive.subject.name}</p>
                <h4 className="font-bold text-jp-ink leading-tight mb-2 line-clamp-2" title={archive.title}>{archive.title}</h4>
                <p className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-md w-max mb-4">Année {archive.year}</p>
              </div>

              <a 
                href={archive.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full mt-auto bg-gray-50 hover:bg-jp-primary text-gray-700 hover:text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2"
              >
                <Download size={16} />
                Télécharger
              </a>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
