// backend_api/routes/barang.js
const express = require('express');
const router = express.Router();
// PATH KE DB DAN UTILS HARUS SESUAI DENGAN KOREKSI TERAKHIR
const db = require('../config/db'); 
const authenticateToken = require('../middleware/auth');
const { generateKodeBarang } = require('../utils/barangUtils');

// ===================================================
// ROUTE CRUD MASTER BARANG
// ===================================================

// GET ALL (Membutuhkan Token)
router.get('/', authenticateToken, async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM master_barang ORDER BY id DESC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error saat mengambil data barang." });
    }
});

// POST (CREATE BARANG BARU - Membutuhkan Token)
router.post('/', authenticateToken, async (req, res) => {
    const { nama_barang, harga, foto } = req.body;

    if (!nama_barang || !harga) {
        return res.status(400).json({ message: "Nama barang dan harga wajib diisi." });
    }

    try {
        const kode_barang = await generateKodeBarang(); // Generate kode unik
        const result = await db.query(
            'INSERT INTO master_barang (kode_barang, nama_barang, harga, foto) VALUES ($1, $2, $3, $4) RETURNING *',
            [kode_barang, nama_barang, harga, foto || null]
        );
        res.status(201).json({ 
            message: 'Barang berhasil ditambahkan', 
            barang: result.rows[0] 
        });
    } catch (err) {
        console.error(err);
        // Error code 23505 adalah error constraint unik (kode_barang kembar)
        if (err.code === '23505') {
             return res.status(400).json({ message: "Kode barang sudah ada." });
        }
        res.status(500).json({ message: "Server error saat membuat barang." });
    }
});

// PUT (UPDATE BARANG - Membutuhkan Token)
router.put('/:id', authenticateToken, async (req, res) => {
    const { id } = req.params;
    const { nama_barang, harga, foto, stok } = req.body;

    try {
        const result = await db.query(
            'UPDATE master_barang SET nama_barang = $1, harga = $2, foto = $3, stok = $4 WHERE id = $5 RETURNING *',
            [nama_barang, harga, foto || null, stok || 0, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Barang tidak ditemukan." });
        }

        res.json({ message: 'Barang berhasil diupdate', barang: result.rows[0] });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error saat mengupdate barang." });
    }
});

// DELETE (Membutuhkan Token)
router.delete('/:id', authenticateToken, async (req, res) => {
    const { id } = req.params;

    try {
        const result = await db.query('DELETE FROM master_barang WHERE id = $1 RETURNING *', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Barang tidak ditemukan." });
        }

        res.json({ message: 'Barang berhasil dihapus' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error saat menghapus barang." });
    }
});

module.exports = router;