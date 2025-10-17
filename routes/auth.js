// backend_api/routes/auth.js
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
// KOREKSI PATH: Sesuaikan dengan lokasi db.js yang benar
const db = require('../config/db');; // <-- MENGGUNAKAN PATH BERDASARKAN STRUKTUR FOLDER TERAKHIR (../db/db)
const bcrypt = require('bcrypt'); 
// Ganti secret key Anda
const jwtSecret = 'KUNCI_RAHASIA_MGE_2025_INDRA_SANGAT_AMAN'; 

// ===================================================
// ROUTE DARURAT: REGISTRASI (Untuk memperbaiki hash user mge)
// ===================================================
router.post('/register', async (req, res) => {
    const { username, password } = req.body;
    
    // Secara praktis, registrasi ini hanya untuk user mge
    if (username !== 'indrany') {
        return res.status(403).json({ message: 'Registrasi hanya diizinkan untuk user mge.' });
    }

    try {
        // 1. Hapus user 'mge' lama jika ada
        await db.query('DELETE FROM users WHERE username = $1', ['mge']);
        
        // 2. Buat hash baru menggunakan instalasi bcrypt di sistem Anda
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        // 3. Masukkan user baru dengan hash yang baru dibuat
        await db.query(
            'INSERT INTO users (username, password) VALUES ($1, $2) RETURNING *', 
            [username, hashedPassword]
        );

        console.log(`[BERHASIL] User indrany Dibuat dengan HASH BARU: ${hashedPassword}`);
        res.status(201).json({ message: 'Registrasi BERHASIL! Coba LOGIN sekarang.' });
    } catch (err) {
        console.error('Error registrasi:', err);
        res.status(500).json({ message: 'Server error saat registrasi.' });
    }
});
// ===================================================
// ROUTE LOGIN UTAMA
// ===================================================

router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    try {
        // Cek user di tabel users
        const result = await db.query('SELECT * FROM users WHERE username = $1', [username]);
        const user = result.rows[0];

        if (!user) {
            return res.status(401).json({ message: 'Username atau password salah.' });
        }

        // Bandingkan password
        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return res.status(401).json({ message: 'Username atau password salah.' });
        }

        // Buat token JWT
        const token = jwt.sign({ username: user.username, id: user.id }, jwtSecret, { expiresIn: '1h' });

        res.json({ 
            message: 'Login berhasil', 
            token: token 
        });

    } catch (err) {
        console.error('Error saat login:', err); 
        res.status(500).json({ message: 'Server error.' });
    }
});

module.exports = router;