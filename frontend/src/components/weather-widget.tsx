"use client";

import { useEffect, useState } from "react";
import { Cloud, CloudRain, CloudLightning, Sun, Wind, Droplets, Loader2, CloudDrizzle, AlertCircle, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";

interface WeatherData {
  main: { temp: number; humidity: number; feels_like: number; };
  weather: Array<{ main: string; description: string; }>;
  wind: { speed: number; };
  name: string;
}

export function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [currentTime, setCurrentTime] = useState("");

  const API_KEY = "6e51b167177c577e77b399cb5515757a"; 
  const CITY = "Medan";

  // Efek Jam Digital
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + " WIB");
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch Data Cuaca
  useEffect(() => {
    const fetchWeather = async () => {
      setLoading(true);
      setErrorMsg("");
      try {
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${CITY}&units=metric&lang=id&appid=${API_KEY}`
        );
        
        if (!response.ok) {
           if(response.status === 401) throw new Error("Menunggu Aktivasi API Key...");
           throw new Error("Gagal memuat cuaca");
        }

        const data = await response.json();
        setWeather(data);
      } catch (err: any) {
        // console.error(err); // Opsional: matikan log agar console bersih
        setErrorMsg(err.message || "Error");
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
    const interval = setInterval(fetchWeather, 600000); 
    return () => clearInterval(interval);
  }, []);

  // Ikon Cuaca dengan Warna Lebih Hidup
  const getWeatherIcon = (condition: string = "") => {
    switch (condition.toLowerCase()) {
      case "clouds": return <Cloud className="w-10 h-10 text-slate-400 drop-shadow-sm" />;
      case "rain": return <CloudRain className="w-10 h-10 text-blue-500 drop-shadow-sm" />;
      case "drizzle": return <CloudDrizzle className="w-10 h-10 text-blue-400 drop-shadow-sm" />;
      case "thunderstorm": return <CloudLightning className="w-10 h-10 text-yellow-500 drop-shadow-sm" />;
      case "clear": return <Sun className="w-10 h-10 text-orange-500 drop-shadow-sm" />;
      default: return <Cloud className="w-10 h-10 text-slate-400 drop-shadow-sm" />;
    }
  };

  // 1. Tampilan Loading (Kecil & Rapi)
  if (loading) return (
    <Card className="p-3 bg-white/80 backdrop-blur-md border border-white/20 shadow-xl flex items-center gap-3 rounded-2xl min-w-[140px]">
       <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
       <span className="text-xs font-semibold text-slate-600">Update Cuaca...</span>
    </Card>
  );

  // 2. Tampilan Error (Informatif tapi tidak mengganggu)
  if (errorMsg) return (
    <Card className="p-3 bg-red-50/90 backdrop-blur-md border border-red-200 shadow-xl rounded-2xl flex items-center gap-2 max-w-[200px]">
       <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
       <span className="text-[10px] font-medium text-red-600 leading-tight">{errorMsg}</span>
    </Card>
  );

  if (!weather) return null;

  // 3. TAMPILAN UTAMA (PREMIUM)
  return (
    <Card className="relative overflow-hidden border-none shadow-2xl bg-white/85 backdrop-blur-xl p-4 min-w-[240px] rounded-3xl ring-1 ring-white/50">
      
      {/* Background Gradient Halus (Opsional) */}
      <div className="absolute top-0 right-0 w-20 h-20 bg-blue-400/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>

      {/* Header: Lokasi & Waktu */}
      <div className="flex justify-between items-start mb-3 relative z-10">
        <div>
           <div className="flex items-center gap-1.5 text-slate-500 mb-0.5">
              <Clock className="w-3 h-3" />
              <span className="text-[10px] font-bold tracking-wider">{currentTime}</span>
           </div>
           <h3 className="text-lg font-bold text-slate-800 leading-tight">{weather.name}</h3>
           <p className="text-xs text-slate-500 capitalize font-medium">{weather.weather[0].description}</p>
        </div>
        {getWeatherIcon(weather.weather[0].main)}
      </div>
      
      {/* Suhu Besar */}
      <div className="flex items-baseline gap-1 mb-4 relative z-10">
         <span className="text-5xl font-black text-slate-800 tracking-tighter drop-shadow-sm">
            {Math.round(weather.main.temp)}°
         </span>
         <div className="flex flex-col text-xs text-slate-500 font-medium">
            <span>RealFeel</span>
            <span>{Math.round(weather.main.feels_like)}°</span>
         </div>
      </div>

      {/* Grid Detail (Angin & Kelembaban) */}
      <div className="grid grid-cols-2 gap-2 relative z-10">
         <div className="flex items-center gap-2 bg-blue-50/80 p-2 rounded-xl border border-blue-100/50">
            <div className="p-1.5 bg-white rounded-full shadow-sm text-blue-500">
               <Droplets className="w-3.5 h-3.5" />
            </div>
            <div className="flex flex-col">
               <span className="text-[9px] text-slate-400 font-bold uppercase">Lembab</span>
               <span className="text-xs font-bold text-slate-700">{weather.main.humidity}%</span>
            </div>
         </div>
         
         <div className="flex items-center gap-2 bg-slate-100/80 p-2 rounded-xl border border-slate-200/50">
            <div className="p-1.5 bg-white rounded-full shadow-sm text-slate-500">
               <Wind className="w-3.5 h-3.5" />
            </div>
            <div className="flex flex-col">
               <span className="text-[9px] text-slate-400 font-bold uppercase">Angin</span>
               <span className="text-xs font-bold text-slate-700">{weather.wind.speed} m/s</span>
            </div>
         </div>
      </div>
    </Card>
  );
}