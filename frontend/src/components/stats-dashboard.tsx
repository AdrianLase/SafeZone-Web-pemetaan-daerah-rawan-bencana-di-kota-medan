import { X, BarChart3, PieChart as PieIcon } from "lucide-react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import type { DisasterData } from "@/lib/api";

interface StatsDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  data: DisasterData[];
  type: string;
}

export function StatsDashboard({ isOpen, onClose, data, type }: StatsDashboardProps) {
  if (!isOpen) return null;

  // 1. DATA UNTUK BAR CHART (Top 5 Kerugian)
  const chartDataLoss = [...data]
    .sort((a, b) => b.total_kerugian - a.total_kerugian)
    .slice(0, 5)
    .map(item => ({
      name: item.nama_kecamatan,
      kerugian: item.total_kerugian,
    }));

  // 2. DATA UNTUK PIE CHART (Distribusi Risiko)
  const riskCounts = data.reduce((acc, curr) => {
    acc[curr.tingkat_luas_bencana] = (acc[curr.tingkat_luas_bencana] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const chartDataRisk = [
    { name: 'Tinggi', value: riskCounts['tinggi'] || 0, color: '#EA4335' }, // Merah
    { name: 'Sedang', value: riskCounts['sedang'] || 0, color: '#FBBC04' }, // Kuning
    { name: 'Rendah', value: riskCounts['rendah'] || 0, color: '#34A853' }, // Hijau
  ].filter(item => item.value > 0);

  // Custom Tooltip untuk Bar Chart
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-2 border border-slate-200 shadow-md rounded text-xs">
          <p className="font-bold mb-1">{label}</p>
          <p className="text-slate-600">
            Rp {payload[0].value.toLocaleString()} Juta
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col">
        
        {/* Header Modal */}
        <div className="flex justify-between items-center p-4 border-b sticky top-0 bg-white z-10">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Dashboard Statistik</h2>
              <p className="text-xs text-slate-500 capitalize">Analisis Data {type.replace('_', ' ')}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* Content Charts */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50/50 flex-1">
          
          {/* CHART 1: Top 5 Kerugian */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-slate-400" />
              5 Kecamatan dengan Kerugian Tertinggi
            </h3>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartDataLoss} layout="vertical" margin={{ left: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={100} 
                    tick={{fontSize: 10}} 
                    interval={0}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="kerugian" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* CHART 2: Distribusi Risiko */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-slate-400" />
              Proporsi Tingkat Risiko
            </h3>
            <div className="h-[250px] w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartDataRisk}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartDataRisk.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="md:col-span-2 grid grid-cols-3 gap-4">
             <div className="bg-white p-4 rounded-lg border border-slate-200 text-center">
                <p className="text-xs text-slate-500 uppercase font-bold">Total Kerugian</p>
                <p className="text-lg font-bold text-slate-800">
                  Rp {data.reduce((a, b) => a + b.total_kerugian, 0).toLocaleString()} Jt
                </p>
             </div>
             <div className="bg-white p-4 rounded-lg border border-slate-200 text-center">
                <p className="text-xs text-slate-500 uppercase font-bold">Total Penduduk</p>
                <p className="text-lg font-bold text-slate-800">
                  {data.reduce((a, b) => a + b.jumlah_penduduk_terpapar, 0).toLocaleString()} Jiwa
                </p>
             </div>
             <div className="bg-white p-4 rounded-lg border border-slate-200 text-center">
                <p className="text-xs text-slate-500 uppercase font-bold">Rata-rata Luas</p>
                <p className="text-lg font-bold text-slate-800">
                  {(data.reduce((a, b) => a + b.potensi_luas_bencana, 0) / (data.length || 1)).toFixed(2)} Ha
                </p>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}