"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LineChart,
  Line
} from "recharts";

type MatiereData = {
  nom: string;
  moyenneEleve: string;
};

type RecentGradeData = {
  id: string;
  subject: string;
  type: string;
  grade: string;
  date: string;
};

export function MoyennesBarChart({ matieres }: { matieres: MatiereData[] }) {
  const data = matieres
    .map(m => ({
      subject: m.nom.length > 10 ? m.nom.substring(0, 10) + "..." : m.nom,
      fullSubject: m.nom,
      moyenne: parseFloat(m.moyenneEleve),
    }))
    .filter(m => !isNaN(m.moyenne));

  if (data.length === 0) {
    return <div className="h-full flex items-center justify-center text-gray-400">Aucune donnée disponible</div>;
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 rounded-xl shadow-lg border border-gray-100">
          <p className="font-bold text-jp-ink mb-1">{data.fullSubject}</p>
          <p className="text-jp-primary font-semibold">Moyenne : {data.moyenne.toFixed(2)}/20</p>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 20, right: 0, left: -20, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
        <XAxis 
          dataKey="subject" 
          axisLine={false} 
          tickLine={false} 
          tick={{ fontSize: 11, fill: "#6b7280" }}
          dy={10}
        />
        <YAxis 
          axisLine={false} 
          tickLine={false} 
          tick={{ fontSize: 11, fill: "#6b7280" }}
          domain={[0, 20]}
          ticks={[0, 5, 10, 15, 20]}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f9fafb' }} />
        <Bar dataKey="moyenne" radius={[6, 6, 0, 0]} maxBarSize={50}>
          {data.map((entry, index) => (
            <Cell 
              key={`cell-${index}`} 
              fill={entry.moyenne >= 14 ? "#10b981" : entry.moyenne >= 10 ? "#2563eb" : "#ef4444"} 
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function EvolutionLineChart({ recentGrades }: { recentGrades: RecentGradeData[] }) {
  // On inverse pour avoir l'ordre chronologique (du plus ancien au plus récent)
  const data = [...recentGrades].reverse().map((g, index) => {
    // Extrait le nombre de "14/20"
    const val = parseFloat(g.grade.split("/")[0]);
    return {
      name: `Note ${index + 1}`,
      date: g.date,
      subject: g.subject,
      note: isNaN(val) ? 0 : val
    };
  });

  if (data.length === 0) {
    return <div className="h-full flex items-center justify-center text-gray-400">Aucune donnée disponible</div>;
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 rounded-xl shadow-lg border border-gray-100">
          <p className="font-bold text-jp-ink mb-1">{data.subject}</p>
          <p className="text-xs text-gray-500 mb-2">{data.date}</p>
          <p className="text-jp-primary font-semibold">Note : {data.note}/20</p>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
        <XAxis 
          dataKey="name" 
          axisLine={false} 
          tickLine={false} 
          tick={{ fontSize: 10, fill: "#9ca3af" }}
          dy={10}
        />
        <YAxis 
          axisLine={false} 
          tickLine={false} 
          tick={{ fontSize: 10, fill: "#9ca3af" }}
          domain={[0, 20]}
          ticks={[0, 10, 20]}
        />
        <Tooltip content={<CustomTooltip />} />
        <Line 
          type="monotone" 
          dataKey="note" 
          stroke="#2563eb" 
          strokeWidth={3}
          dot={{ r: 4, fill: "#2563eb", strokeWidth: 2, stroke: "#fff" }}
          activeDot={{ r: 6, fill: "#10b981", strokeWidth: 0 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
