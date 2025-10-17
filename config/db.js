// backend_api/config/db.js

const { Pool } = require('pg');

// Konfigurasi koneksi Anda
const pool = new Pool({
  user: 'postgres', 
  host: 'localhost',
  database: 'mge_db',
  password: '12345678', // <-- Pastikan ini password Anda
  port: 5432,
});

// Mengekspor fungsi query
module.exports = {
  query: (text, params) => pool.query(text, params),
};

// HAPUS SEMUA KODE LAIN DI SINI, TERUTAMA YANG MENGANDUNG require('./routes/auth')