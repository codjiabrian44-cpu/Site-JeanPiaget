"use client";

import { motion } from "framer-motion";
import { BookOpen, Calendar, TrendingUp, Clock, Trophy, Activity } from "lucide-react";
import BulletinDownloadButton from "@/components/BulletinDownloadButton";
import { MoyennesBarChart, EvolutionLineChart } from "@/components/charts/AverageChart";

type Props = {
  studentId: string;
  termId: string;
  studentName: string;
  moyenneGenerale: string;
  rang: string;
  absences: number;
  recentGrades: { id: string; subject: string; type: string; grade: string; date: string }[];
  matieres: { nom: string; moyenneEleve: string }[];
};

export default function StudentDashboardClient({ 
  studentId, termId, studentName, moyenneGenerale, rang, absences, recentGrades, matieres 
}: Props) {
  
  const stats = [
    { title: "Moyenne Générale", value: moyenneGenerale, max: "/20", icon: <TrendingUp size={24} />, color: "text-jp-primary", bg: "bg-jp-primary/10" },
    { title: "Classement", value: rang.split(" / ")[0], max: ` / ${rang.split(" / ")[1]}`, icon: <Trophy size={24} />, color: "text-amber-500", bg: "bg-amber-100" },
    { title: "Absences", value: absences.toString(), max: "heures", icon: <Calendar size={24} />, color: "text-jp-red", bg: "bg-jp-red/10" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-outfit text-gray-900">Bonjour, {studentName}</h1>
          <p className="text-gray-500 mt-1">Voici le résumé de votre trimestre en cours.</p>
        </div>
        
        {/* LE BOUTON DYNAMIQUE */}
        <BulletinDownloadButton studentId={studentId} termId={termId} />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex items-center gap-6"
          >
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${stat.bg} ${stat.color}`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">{stat.title}</p>
              <div className="flex items-baseline gap-1">
                <h3 className="text-3xl font-bold text-gray-900 font-outfit">{stat.value}</h3>
                {stat.max && <span className="text-sm font-medium text-gray-400">{stat.max}</span>}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        
        {/* Chart Section - Moyennes */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col min-h-[400px]"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold font-outfit text-gray-900">Moyennes par Matière</h3>
            <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
              <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-jp-green"></div> &ge; 14</span>
              <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-jp-primary"></div> &ge; 10</span>
              <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-jp-red"></div> &lt; 10</span>
            </div>
          </div>
          <div className="flex-1 w-full mt-4">
            <MoyennesBarChart matieres={matieres} />
          </div>
        </motion.div>

        {/* Right Column */}
        <div className="space-y-6 lg:col-span-1 flex flex-col">
          {/* Evolution Chart */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex-1 min-h-[200px] flex flex-col"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold font-outfit text-gray-900 flex items-center gap-2">
                <Activity size={18} className="text-jp-primary" />
                Évolution
              </h3>
            </div>
            <div className="flex-1 w-full">
               <EvolutionLineChart recentGrades={recentGrades} />
            </div>
          </motion.div>

          {/* Recent Grades */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex-1"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold font-outfit text-gray-900">Dernières Notes</h3>
            </div>
            <div className="space-y-4">
              {recentGrades.map((grade, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-2xl hover:bg-gray-50 transition border border-transparent hover:border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-jp-primary/10 flex items-center justify-center text-jp-primary">
                      <BookOpen size={18} />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm line-clamp-1">{grade.subject}</p>
                      <p className="text-xs text-gray-500">{grade.type}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">{grade.grade}</p>
                    <p className="text-[10px] text-gray-400">{grade.date}</p>
                  </div>
                </div>
              ))}
              {recentGrades.length === 0 && (
                 <p className="text-sm text-gray-400 text-center py-4">Aucune note récente.</p>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
