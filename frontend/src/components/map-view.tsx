"use client";

import { useState } from "react";
import {
  useGetBanjirQuery,
  useGetBanjirBandangQuery,
  useGetCuacaEkstrimQuery,
  useGetGempaBumiQuery,
  useGetKekeringanQuery,
  useGetLikuifaksiQuery,
  type DisasterData,
} from "@/lib/api";
import { Sidebar } from "@/components/sidebar";
import Map from "@/components/map";
import { WeatherWidget } from "@/components/weather-widget";
import { StatsDashboard } from "@/components/stats-dashboard";
import { Search, CloudSun, X } from "lucide-react"; // Import Icon Baru
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button"; // Import Button Shadcn (atau html button biasa)

type DisasterType = "banjir" | "banjir_bandang" | "cuaca_ekstrim" | "gempa_bumi" | "kekeringan" | "likuifaksi";

export default function MapView() {
  // --- STATE MANAGEMENT ---
  const [activeType, setActiveType] = useState<DisasterType>("banjir");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<DisasterData | null>(null);
  const [riskFilter, setRiskFilter] = useState("all"); 
  const [showStats, setShowStats] = useState(false);
  
  // STATE BARU: Toggle Widget Cuaca (Default: true / muncul)
  const [showWeather, setShowWeather] = useState(true);

  // --- DATA FETCHING ---
  const banjir = useGetBanjirQuery();
  const banjirBandang = useGetBanjirBandangQuery();
  const cuaca = useGetCuacaEkstrimQuery();
  const gempa = useGetGempaBumiQuery();
  const kekeringan = useGetKekeringanQuery();
  const likuifaksi = useGetLikuifaksiQuery();

  // --- LOGIKA PEMILIHAN DATA ---
  let currentData: DisasterData[] = [];
  let isLoading = false;

  switch (activeType) {
    case "banjir": currentData = banjir.data || []; isLoading = banjir.isLoading; break;
    case "banjir_bandang": currentData = banjirBandang.data || []; isLoading = banjirBandang.isLoading; break;
    case "cuaca_ekstrim": currentData = cuaca.data || []; isLoading = cuaca.isLoading; break;
    case "gempa_bumi": currentData = gempa.data || []; isLoading = gempa.isLoading; break;
    case "kekeringan": currentData = kekeringan.data || []; isLoading = kekeringan.isLoading; break;
    case "likuifaksi": currentData = likuifaksi.data || []; isLoading = likuifaksi.isLoading; break;
  }

  // --- FILTERING ---
  const filteredData = currentData.filter(item => {
    const matchesSearch = item.nama_kecamatan.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRisk = riskFilter === "all" || item.tingkat_luas_bencana === riskFilter;
    return matchesSearch && matchesRisk;
  });

  const handleTypeChange = (type: string) => {
    setActiveType(type as DisasterType);
    setSelectedItem(null);
    setRiskFilter("all"); 
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 overflow-hidden">
      
      <StatsDashboard 
        isOpen={showStats} 
        onClose={() => setShowStats(false)} 
        data={currentData} 
        type={activeType}
      />

      <Sidebar 
        activeType={activeType}
        onTypeChange={handleTypeChange}
        data={filteredData}
        selectedItem={selectedItem}
        onItemSelect={setSelectedItem}
        isLoading={isLoading}
        riskFilter={riskFilter}
        onFilterChange={setRiskFilter}
        onShowStats={() => setShowStats(true)}
      />

      <div className="flex-1 flex flex-col relative">
        
        {/* Search Bar */}
        <div className="absolute top-4 left-4 z-[1000] w-72 bg-white rounded-md shadow-md">
           <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Cari nama kecamatan..."
                className="pl-9 border-none focus-visible:ring-0"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
           </div>
        </div>

        {/* --- LOGIKA TOGGLE WIDGET CUACA (UPDATED) --- */}
        <div className="absolute top-4 right-16 z-[1000] flex flex-col items-end gap-2">
           
           {/* 1. Tombol Toggle (Selalu Muncul) */}
           <button 
             onClick={() => setShowWeather(!showWeather)}
             className={`
               flex items-center justify-center w-10 h-10 rounded-full shadow-md transition-all duration-300 border
               ${showWeather 
                 ? "bg-white text-slate-600 border-slate-200 hover:bg-slate-50" 
                 : "bg-blue-600 text-white border-blue-600 hover:bg-blue-700 animate-bounce-slow"}
             `}
             title={showWeather ? "Sembunyikan Cuaca" : "Lihat Cuaca"}
           >
             {showWeather ? <X className="w-5 h-5" /> : <CloudSun className="w-5 h-5" />}
           </button>

           {/* 2. Widget Cuaca (Muncul/Hilang dengan Animasi) */}
           <div className={`
             transition-all duration-300 origin-top-right
             ${showWeather 
               ? "opacity-100 scale-100 translate-y-0 pointer-events-auto" 
               : "opacity-0 scale-95 -translate-y-2 pointer-events-none absolute top-12 right-0"}
           `}>
              <WeatherWidget />
           </div>

        </div>
        {/* ------------------------------------------- */}

        {/* Legend Overlay */}
        <div className="absolute bottom-6 right-6 bg-white/95 backdrop-blur-sm p-3 rounded-md shadow-lg border border-slate-100 text-xs z-[1000] min-w-[140px]">
             <div className="font-bold mb-2 text-slate-800 border-b pb-1">Indikator Peta</div>
             <div className="flex items-center gap-2 mb-1.5">
                <span className="w-3 h-3 rounded-full bg-[#EA4335] shadow-sm"></span> 
                <span>Risiko Tinggi</span>
             </div>
             <div className="flex items-center gap-2 mb-1.5">
                <span className="w-3 h-3 rounded-full bg-[#FBBC04] shadow-sm"></span> 
                <span>Risiko Sedang</span>
             </div>
             <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#34A853] shadow-sm"></span> 
                <span>Risiko Rendah</span>
             </div>
        </div>

        {/* Map */}
        <div className="flex-1 w-full h-full z-0">
           <Map 
             data={filteredData} 
             activeType={activeType} 
             selectedItem={selectedItem}
             onItemClick={setSelectedItem}
           />
        </div>
      </div>

    </div>
  );
}