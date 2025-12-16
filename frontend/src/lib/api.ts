import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export type Tingkat = 'rendah' | 'sedang' | 'tinggi';

export interface DisasterData {
  id: number;
  nama_kecamatan: string;
  
  // Penduduk
  jumlah_penduduk_terpapar: number;
  tingkat_potensi_penduduk: Tingkat;
  
  // Ekonomi
  total_kerugian: number; // Juta Rupiah
  tingkat_kerugian: Tingkat;
  
  // Lingkungan
  potensi_kerusakan_lingkungan: number;
  tingkat_kerusakan_lingkungan: Tingkat;
  
  // Luas
  potensi_luas_bencana: number; // Hektar
  tingkat_luas_bencana: Tingkat; // Kita gunakan ini sebagai warna peta utama
  
  geom: {
    type: "Polygon" | "MultiPolygon";
    coordinates: any[];
  };
}

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: "http://localhost:3001/api" }),
  endpoints: (builder) => ({
    getBanjir: builder.query<DisasterData[], void>({ query: () => "banjir" }),
    getBanjirBandang: builder.query<DisasterData[], void>({ query: () => "banjir-bandang" }),
    getCuacaEkstrim: builder.query<DisasterData[], void>({ query: () => "cuaca-ekstrim" }),
    getGempaBumi: builder.query<DisasterData[], void>({ query: () => "gempa-bumi" }),
    getKekeringan: builder.query<DisasterData[], void>({ query: () => "kekeringan" }),
    getLikuifaksi: builder.query<DisasterData[], void>({ query: () => "likuifaksi" }),
  }),
});

export const {
  useGetBanjirQuery,
  useGetBanjirBandangQuery,
  useGetCuacaEkstrimQuery,
  useGetGempaBumiQuery,
  useGetKekeringanQuery,
  useGetLikuifaksiQuery,
} = api;