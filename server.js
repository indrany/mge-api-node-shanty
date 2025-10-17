// backend_api/server.js
const express = require('express');
const app = express();
const PORT = 3000;

// ===================================================
// IMPORT KRITIS
// ===================================================
// KOREKSI PATH AKHIR: db.js sekarang ada di folder config/
const db = require('./config/db'); 
const authRoutes = require('./routes/auth'); 
const barangRoutes = require('./routes/barang'); 

// Middleware
app.use(express.json()); 

// ===================================================
// SETUP DATABASE OTOMATIS (Deklarasi Fungsi)
// ===================================================
const setupDatabase = async () => {
    try {
        console.log('Memulai pengecekan dan setup database...');
        
        // 1. Buat Tabel USERS
        await db.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL
            );
        `);
        console.log('Tabel users berhasil dibuat atau sudah ada.');

        // 2. Buat Tabel MASTER BARANG
        await db.query(`
            CREATE TABLE IF NOT EXISTS master_barang (
                id SERIAL PRIMARY KEY,
                kode_barang VARCHAR(20) UNIQUE, 
                nama_barang VARCHAR(100) NOT NULL,
                stok INTEGER NOT NULL DEFAULT 0, 
                harga NUMERIC(10, 2) NOT NULL,
                foto VARCHAR(255)
            );
        `);
        console.log('Tabel master_barang berhasil dibuat atau sudah ada.');

        // 3. Insert User MGE (Hanya jika belum ada)
        // BAGIAN INI DIKOMENTARI UNTUK MENCEGAH HASH YANG SALAH OTOMATIS
        // SILAKAN MASUKKAN USER 'mge' DENGAN PASSWORD '12345678' SECARA MANUAL DI PGADMIN
        /*
        const checkUser = await db.query('SELECT id FROM users WHERE username = $1', ['mge']);
        if (checkUser.rows.length === 0) {
            const hashedPassword = '$2a$10$wN9P34l/bB0m8YwK3V.6j.Y0.Y0.Y0.Y0.Y0.Y0.Y0.Y0.Y0.Y0'; 
            await db.query(
                'INSERT INTO users (username, password) VALUES ($1, $2)',
                ['mge', hashedPassword]
            );
            console.log('User mge berhasil ditambahkan. (Password: 12345678)');
        } else {
            console.log('User mge sudah ada.');
        }
        */

    } catch (err) {
        console.error('Gagal setup database:', err.message);
        if (err.code === '-1') {
             console.error('*** PASTIKAN POSTGRESQL ANDA SUDAH BERJALAN DAN KONFIGURASI DI db.js SUDAH BENAR ***');
        }
        process.exit(1); 
    }
};

// ===================================================
// ROUTES UTAMA
// ===================================================

app.use('/api/auth', authRoutes);
app.use('/api/barang', barangRoutes);

app.get('/', (req, res) => {
    res.send('Backend Server is Running!');
});

// ===================================================
// START SERVER (Panggilan Fungsi)
// ===================================================

setupDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`Server berjalan di http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error('Aplikasi gagal dimulai:', err.message);
    process.exit(1);
});