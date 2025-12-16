import { useEffect, useRef } from "react";
import { 
  CloudRain, Waves, Sun, Activity, CloudLightning, AlertTriangle, 
  Users, Banknote, Trees, Map as MapIcon, ChevronRight, Filter, PieChart 
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { DisasterData, Tingkat } from "@/lib/api";

interface SidebarProps {
  activeType: string;
  onTypeChange: (type: string) => void;
  data: DisasterData[];
  selectedItem: DisasterData | null;
  onItemSelect: (item: DisasterData) => void;
  isLoading: boolean;
  riskFilter: string;
  onFilterChange: (filter: string) => void;
  onShowStats: () => void;
}

// Konfigurasi Kategori Bencana
const categories = [
  { id: "banjir", label: "Banjir", icon: CloudRain, color: "text-blue-500", bg: "bg-blue-50", border: "border-blue-200" },
  { id: "banjir_bandang", label: "Banjir Bandang", icon: Waves, color: "text-cyan-600", bg: "bg-cyan-50", border: "border-cyan-200" },
  { id: "cuaca_ekstrim", label: "Cuaca Ekstrim", icon: CloudLightning, color: "text-yellow-600", bg: "bg-yellow-50", border: "border-yellow-200" },
  { id: "gempa_bumi", label: "Gempa Bumi", icon: Activity, color: "text-red-600", bg: "bg-red-50", border: "border-red-200" },
  { id: "kekeringan", label: "Kekeringan", icon: Sun, color: "text-orange-500", bg: "bg-orange-50", border: "border-orange-200" },
  { id: "likuifaksi", label: "Likuifaksi", icon: AlertTriangle, color: "text-purple-600", bg: "bg-purple-50", border: "border-purple-200" },
];

// Helper Warna Badge Risiko
const getLevelColor = (level: Tingkat) => {
  switch(level) {
    case 'tinggi': return 'bg-red-500 text-white';
    case 'sedang': return 'bg-yellow-500 text-white';
    default: return 'bg-green-500 text-white';
  }
};

export function Sidebar({ 
  activeType, 
  onTypeChange, 
  data, 
  selectedItem, 
  onItemSelect, 
  isLoading,
  riskFilter,
  onFilterChange,
  onShowStats
}: SidebarProps) {
  
  const listRef = useRef<HTMLDivElement>(null);

  // Efek Auto Scroll saat item dipilih
  useEffect(() => {
    if (selectedItem) {
      const elementId = `item-${selectedItem.id}`;
      const element = document.getElementById(elementId);
      
      if (element) {
        element.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
      }
    }
  }, [selectedItem]);

  return (
    <div className="w-[340px] flex flex-col bg-white border-r h-full shadow-xl z-20 shrink-0 font-sans">
      
      {/* 1. Header & Jenis Bencana */}
      <div className="p-4 border-b bg-slate-50/50">
        <div className="flex justify-between items-center mb-3">
           <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Jenis Bencana</h2>
           
           {/* Tombol Statistik */}
           <button 
             onClick={onShowStats}
             className="flex items-center gap-1.5 px-2 py-1 bg-white border border-slate-300 rounded text-[10px] font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors shadow-sm"
           >
             <PieChart className="w-3 h-3" />
             STATISTIK
           </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeType === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onTypeChange(cat.id)}
                className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all duration-200 ${
                  isActive 
                    ? `${cat.bg} ${cat.border} ring-1 ring-offset-1` 
                    : "bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300"
                }`}
              >
                <Icon className={`w-5 h-5 mb-1.5 ${isActive ? cat.color : "text-slate-400"}`} />
                <span className={`text-[10px] font-semibold text-center leading-tight ${isActive ? "text-slate-800" : "text-slate-500"}`}>
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Filter Tingkat Risiko */}
      <div className="p-4 border-b bg-white">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-3 h-3 text-slate-400" />
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Filter Tingkat Risiko</h2>
        </div>
        
        <div className="grid grid-cols-4 gap-2">
          {['all', 'tinggi', 'sedang', 'rendah'].map((filterType) => (
            <button
              key={filterType}
              onClick={() => onFilterChange(filterType)}
              className={`px-3 py-2 rounded text-[10px] font-bold border transition-all uppercase ${
                riskFilter === filterType 
                  ? (filterType === 'all' ? "bg-slate-800 text-white border-slate-800" : 
                     filterType === 'tinggi' ? "bg-red-500 text-white border-red-500" :
                     filterType === 'sedang' ? "bg-yellow-500 text-white border-yellow-500" :
                     "bg-green-500 text-white border-green-500")
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {filterType === 'all' ? 'SEMUA' : filterType}
            </button>
          ))}
        </div>
      </div>

      {/* 3. List Data Wilayah */}
      <div ref={listRef} className="flex-1 overflow-y-auto bg-slate-100 p-3 space-y-3">
        {isLoading ? (
          <div className="text-center py-10 text-slate-400 text-sm animate-pulse">Memuat data analisis...</div>
        ) : data.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-sm bg-white rounded border border-dashed">
            Tidak ada data dengan filter ini.
          </div>
        ) : (
          data.map((item) => (
            <div 
              key={item.id}
              id={`item-${item.id}`}
              onClick={() => onItemSelect(item)}
              className={`
                group relative bg-white rounded-xl border transition-all duration-200 cursor-pointer overflow-hidden
                ${selectedItem?.id === item.id 
                  ? 'ring-2 ring-primary border-primary shadow-lg scale-[1.02] z-10' 
                  : 'border-slate-200 hover:shadow-md hover:border-slate-300'}
              `}
            >
              {/* Header Card */}
              <div className="px-4 py-3 flex justify-between items-center border-b border-slate-50 bg-white">
                <h3 className="font-bold text-sm text-slate-800">{item.nama_kecamatan}</h3>
                <Badge className={`text-[10px] px-2 h-5 shadow-none border-none capitalize ${getLevelColor(item.tingkat_luas_bencana)}`}>
                  Risiko: {item.tingkat_luas_bencana}
                </Badge>
              </div>

              {/* Body Card (Grid Info) */}
              <div className="p-3 grid grid-cols-2 gap-y-3 gap-x-2 text-xs">
                
                {/* Penduduk */}
                <div className="flex items-start gap-2">
                  <div className={`p-1.5 rounded-md shrink-0 ${item.tingkat_potensi_penduduk === 'tinggi' ? 'bg-red-50 text-red-500' : 'bg-slate-50 text-slate-500'}`}>
                    <Users className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase leading-tight mb-0.5">Potensi Penduduk Terpapar</p>
                    <p className="font-medium text-slate-700">{item.jumlah_penduduk_terpapar.toLocaleString()} Jiwa</p>
                  </div>
                </div>

                {/* Kerugian */}
                <div className="flex items-start gap-2">
                  <div className={`p-1.5 rounded-md shrink-0 ${item.tingkat_kerugian === 'tinggi' ? 'bg-red-50 text-red-500' : 'bg-slate-50 text-slate-500'}`}>
                    <Banknote className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase leading-tight mb-0.5">Potensi Kerugian</p>
                    <p className="font-medium text-slate-700">Rp {item.total_kerugian.toLocaleString()} Jt</p>
                  </div>
                </div>

                {/* Lingkungan */}
                <div className="flex items-start gap-2">
                  <div className={`p-1.5 rounded-md shrink-0 ${item.tingkat_kerusakan_lingkungan === 'tinggi' ? 'bg-red-50 text-red-500' : 'bg-slate-50 text-slate-500'}`}>
                    <Trees className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase leading-tight mb-0.5">Potensi Kerusakan Lingkungan</p>
                    <p className="font-medium text-slate-700">{item.potensi_kerusakan_lingkungan} Indeks</p>
                  </div>
                </div>

                {/* Luas */}
                <div className="flex items-start gap-2">
                  <div className={`p-1.5 rounded-md shrink-0 ${item.tingkat_luas_bencana === 'tinggi' ? 'bg-red-50 text-red-500' : 'bg-slate-50 text-slate-500'}`}>
                    <MapIcon className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase leading-tight mb-0.5">Potensi Area Bencana</p>
                    <p className="font-medium text-slate-700">{item.potensi_luas_bencana} Ha</p>
                  </div>
                </div>

              </div>
              
              <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                 <ChevronRight className="w-5 h-5 text-slate-300" />
              </div>

            </div>
          ))
        )}
      </div>
    </div>
  );
}