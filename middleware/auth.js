// backend_api/middleware/auth.js
const jwt = require('jsonwebtoken');
// KOREKSI PATH: Kembali ke root (..), masuk ke config, cari db
const db = require('../config/db'); 
// Ganti dengan SECRET_KEY yang SAMA dengan auth.js
const jwtSecret = 'KUNCI_RAHASIA_MGE_2025_INDRA_SANGAT_AMAN'; 

const authenticateToken = (req, res, next) => {
    // Ambil token dari header Authorization (format: Bearer <token>)
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token == null) {
        return res.status(401).json({ message: 'Akses ditolak. Token tidak ditemukan.' });
    }

    jwt.verify(token, jwtSecret, (err, user) => { 
        if (err) {
            return res.status(403).json({ message: 'Token tidak valid atau kadaluwarsa.' });
        }
        req.user = user; 
        next(); 
    });
};

module.exports = authenticateToken;