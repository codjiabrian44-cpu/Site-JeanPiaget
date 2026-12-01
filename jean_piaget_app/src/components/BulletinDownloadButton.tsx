"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";

export default function BulletinDownloadButton({ studentId, termId }: { studentId: string; termId: string }) {
  const [isLoading, setIsLoading] = useState(false);

  const handleDownload = async () => {
    try {
      setIsLoading(true);
      // Téléchargement direct depuis l'API sécurisée
      const response = await fetch(`/api/bulletin?studentId=${studentId}&termId=${termId}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Erreur lors de la génération du bulletin");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      
      // Essayer d'extraire le nom du fichier depuis les headers (Content-Disposition)
      const disposition = response.headers.get("content-disposition");
      let filename = "Bulletin.pdf";
      if (disposition && disposition.includes("filename=")) {
        filename = disposition.split("filename=")[1].replace(/["']/g, "");
      }
      
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      alert(err.message || "Erreur lors de la génération du bulletin");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button 
      onClick={handleDownload}
      disabled={isLoading || !studentId || !termId}
      className="bg-white border border-gray-200 text-jp-ink px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-gray-50 transition shadow-sm font-medium text-sm disabled:opacity-50"
    >
      {isLoading ? <Loader2 size={18} className="animate-spin text-jp-primary" /> : <Download size={18} className="text-jp-primary" />}
      {isLoading ? "Génération en cours..." : "Télécharger le bulletin"}
    </button>
  );
}
