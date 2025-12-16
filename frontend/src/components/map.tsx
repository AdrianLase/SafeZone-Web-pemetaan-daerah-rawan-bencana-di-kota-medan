"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { DisasterData } from "@/lib/api";

const fixLeafletIcon = (): void => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
  });
};

const getRiskColor = (level: string) => {
  switch (level?.toLowerCase()) {
    case "tinggi": return "#EA4335"; 
    case "sedang": return "#FBBC04"; 
    case "rendah": return "#34A853"; 
    default: return "#9AA0A6";       
  }
};

// --- KAMUS MITIGASI BENCANA ---
// Data statis berisi saran keselamatan berdasarkan jenis bencana
const mitigationTips: Record<string, string[]> = {
  banjir: [
    "💧 Matikan aliran listrik & gas segera.",
    "📄 Simpan dokumen penting dalam plastik kedap air.",
    "🏃 Evakuasi ke tempat yang lebih tinggi.",
    "🚫 Jangan berjalan di arus air yang deras."
  ],
  banjir_bandang: [
    "⛰️ Segera lari ke tempat tinggi secepat mungkin.",
    "🌊 Hindari sungai dan jembatan.",
    "📢 Pantau peringatan dini dari sirene/masjid.",
    "🎒 Siapkan tas siaga bencana (obat & senter)."
  ],
  cuaca_ekstrim: [
    "🏠 Tetap berada di dalam bangunan yang kokoh.",
    "🌳 Hindari berteduh di bawah pohon besar.",
    "🚗 Menepi jika sedang berkendara saat badai.",
    "⚡ Jauhi tiang listrik dan benda logam."
  ],
  gempa_bumi: [
    "🧘 BERLUTUT, BERLINDUNG di bawah meja, dan PEGANGAN.",
    "🏢 Jauhi jendela kaca, lemari, dan dinding luar.",
    "🚪 Jangan gunakan lift, gunakan tangga darurat.",
    "🏟️ Jika di luar, cari area lapang jauh dari gedung."
  ],
  kekeringan: [
    "🚰 Hemat penggunaan air bersih secara ketat.",
    "🌧️ Tampung air hujan jika memungkinkan.",
    "🔥 Hindari membakar sampah (risiko kebakaran).",
    "🌳 Lakukan penghijauan/biopori di lingkungan."
  ],
  likuifaksi: [
    "🏃 Menjauh dari bangunan yang terlihat miring/retak.",
    "🏞️ Cari tanah yang stabil dan keras.",
    "🤝 Bantu lansia dan anak-anak evakuasi.",
    "🚫 Jangan kembali ke rumah sebelum dinyatakan aman."
  ]
};

interface MapProps {
  data: DisasterData[];
  activeType: string;
  onItemClick: (item: DisasterData) => void;
  selectedItem: DisasterData | null;
}

export default function Map({ data, activeType, onItemClick, selectedItem }: MapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  const customStyles = `
    .leaflet-popup-content-wrapper { border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.15); padding: 0; overflow: hidden; }
    .leaflet-popup-content { margin: 0; width: 320px !important; }
    .leaflet-popup-tip { background: white; }
    .leaflet-control-layers { border-radius: 8px; box-shadow: 0 1px 4px rgba(0,0,0,0.3); border: none; }
    
    @keyframes blink-effect {
      0% { fill-opacity: 0.35; stroke-width: 2px; stroke: inherit; }
      50% { fill-opacity: 0.8; stroke-width: 5px; stroke: #333; }
      100% { fill-opacity: 0.35; stroke-width: 2px; stroke: inherit; }
    }
    .blinking-poly { animation: blink-effect 0.8s ease-in-out 4; }
  `;

  useEffect(() => {
    if (!mapRef.current) return;
    fixLeafletIcon();

    if (!leafletMap.current) {
      leafletMap.current = L.map(mapRef.current, { zoomControl: false, attributionControl: false }).setView([3.595196, 98.672222], 12);
      const googleStreets = L.tileLayer('http://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', { maxZoom: 20, subdomains:['mt0','mt1','mt2','mt3'] });
      const googleHybrid = L.tileLayer('http://{s}.google.com/vt/lyrs=s,h&x={x}&y={y}&z={z}', { maxZoom: 20, subdomains:['mt0','mt1','mt2','mt3'] });
      googleStreets.addTo(leafletMap.current);
      L.control.layers({ "Mode Peta": googleStreets, "Mode Satelit": googleHybrid }).addTo(leafletMap.current);
      L.control.zoom({ position: "bottomright" }).addTo(leafletMap.current);
      layerRef.current = L.layerGroup().addTo(leafletMap.current);
    }

    if (layerRef.current) {
      layerRef.current.clearLayers();
      if (data && data.length > 0) {
        data.forEach((item) => {
          if (!item.geom) return;
          const fillColor = getRiskColor(item.tingkat_luas_bencana);
          const isSelected = selectedItem && selectedItem.id === item.id;

          // Ambil Tips Mitigasi berdasarkan Jenis Bencana
          const tips = mitigationTips[activeType] || ["Waspada dan ikuti arahan petugas."];
          const tipsHtml = tips.map(tip => `<li style="margin-bottom:4px;">${tip}</li>`).join("");

          const geoJsonLayer = L.geoJSON(item.geom, {
            style: {
              color: fillColor, fillColor: fillColor, fillOpacity: 0.35, weight: 2, opacity: 1,
              className: isSelected ? 'blinking-poly' : '' 
            },
            onEachFeature: (feature, layer) => {
              // --- POPUP BARU DENGAN MITIGASI ---
              layer.bindPopup(`
                <div style="font-family: 'Roboto', sans-serif;">
                   
                   <div style="background: ${fillColor}; padding: 12px 16px; color: white;">
                     <h3 style="margin: 0; font-size: 16px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">${item.nama_kecamatan}</h3>
                     <div style="font-size: 11px; opacity: 0.95; margin-top: 2px; font-weight: 500;">
                        Rawan ${activeType.replace(/_/g, ' ').toUpperCase()} • Risiko ${item.tingkat_luas_bencana.toUpperCase()}
                     </div>
                   </div>
                   
                   <div style="padding: 16px 16px 12px 16px;">
                      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;">
                        <div><div style="font-size: 9px; color: #64748b; font-weight: 700; text-transform: uppercase;">Penduduk Terpapar</div><div style="font-size: 13px; font-weight: 600; color: #1e293b;">${item.jumlah_penduduk_terpapar.toLocaleString()} Jiwa</div></div>
                        <div><div style="font-size: 9px; color: #64748b; font-weight: 700; text-transform: uppercase;">Estimasi Kerugian</div><div style="font-size: 13px; font-weight: 600; color: #1e293b;">Rp ${item.total_kerugian.toLocaleString()} Jt</div></div>
                        <div><div style="font-size: 9px; color: #64748b; font-weight: 700; text-transform: uppercase;">Kerusakan Alam</div><div style="font-size: 13px; font-weight: 600; color: #1e293b;">${item.potensi_kerusakan_lingkungan} Indeks</div></div>
                        <div><div style="font-size: 9px; color: #64748b; font-weight: 700; text-transform: uppercase;">Luas Area</div><div style="font-size: 13px; font-weight: 600; color: #1e293b;">${item.potensi_luas_bencana} Ha</div></div>
                      </div>

                      <div style="height: 1px; background: #e2e8f0; margin-bottom: 12px;"></div>

                      <div style="background: #f1f5f9; padding: 10px; border-radius: 8px; border-left: 4px solid #3b82f6;">
                         <div style="font-size: 10px; font-weight: 800; color: #3b82f6; text-transform: uppercase; margin-bottom: 4px; display: flex; align-items: center; gap: 4px;">
                            🛡️ EDUKASI & MITIGASI
                         </div>
                         <ul style="margin: 0; padding-left: 14px; font-size: 11px; color: #475569; line-height: 1.4;">
                            ${tipsHtml}
                         </ul>
                      </div>

                   </div>
                </div>
              `);

              if (!isSelected) {
                layer.on("mouseover", () => (layer as L.Path).setStyle({ fillOpacity: 0.6, weight: 3 }));
                layer.on("mouseout", () => (layer as L.Path).setStyle({ fillOpacity: 0.35, weight: 2 }));
              }
              
              layer.on("click", () => {
                onItemClick(item); 
              });
            }
          });

          if (layerRef.current) layerRef.current.addLayer(geoJsonLayer);
          if (isSelected) {
            geoJsonLayer.openPopup();
            const bounds = geoJsonLayer.getBounds();
            leafletMap.current?.fitBounds(bounds, { padding: [100, 100], maxZoom: 15, animate: true, duration: 1.5 });
          }
        });
      }
    }
  }, [data, activeType, selectedItem, onItemClick]);

  return (
    <>
      <style>{customStyles}</style>
      <div ref={mapRef} className="z-0 w-full h-full" style={{ background: '#f8f9fa' }} />
    </>
  );
}