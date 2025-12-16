import express from 'express';
import mysql from 'mysql2/promise';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'safezone',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Helper Function
const getDisasterData = async (req, res, tableName) => {
  try {
    const query = `
      SELECT 
        id, 
        nama_kecamatan,
        jumlah_penduduk_terpapar,
        tingkat_potensi_penduduk,
        total_kerugian,
        tingkat_kerugian,
        potensi_kerusakan_lingkungan,
        tingkat_kerusakan_lingkungan,
        potensi_luas_bencana,
        tingkat_luas_bencana,
        ST_AsGeoJSON(geom) as geom_json 
      FROM ${tableName}
    `;

    const [rows] = await pool.query(query);
    
    const data = rows.map(row => ({
      ...row,
      geom: JSON.parse(row.geom_json)
    }));
    
    res.json(data);
  } catch (error) {
    console.error(`Error fetching ${tableName}:`, error);
    res.status(500).json({ error: `Gagal mengambil data ${tableName}` });
  }
};

// Routes
app.get('/api/banjir', (req, res) => getDisasterData(req, res, 'banjir'));
app.get('/api/banjir-bandang', (req, res) => getDisasterData(req, res, 'banjir_bandang'));
app.get('/api/cuaca-ekstrim', (req, res) => getDisasterData(req, res, 'cuaca_ekstrim'));
app.get('/api/gempa-bumi', (req, res) => getDisasterData(req, res, 'gempa_bumi'));
app.get('/api/kekeringan', (req, res) => getDisasterData(req, res, 'kekeringan'));
app.get('/api/likuifaksi', (req, res) => getDisasterData(req, res, 'likuifaksi'));

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});