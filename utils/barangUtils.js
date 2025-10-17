// backend_api/utils/barangUtils.js

// KOREKSI PATH: Kembali ke root (..), masuk ke config, cari db
const db = require('../config/db'); 

async function generateKodeBarang() {
    const now = new Date();
    const year = now.getFullYear().toString().slice(2); 
    const month = (now.getMonth() + 1).toString().padStart(2, '0'); 
    const prefix = `BRG/${year}/${month}/`;

    const result = await db.query(
        `SELECT kode_barang FROM master_barang WHERE kode_barang LIKE $1 ORDER BY kode_barang DESC LIMIT 1`, 
        [`${prefix}%`]
    );

    let counter = 1;
    if (result.rows.length > 0) {
        const lastCode = result.rows[0].kode_barang;
        const lastNumber = parseInt(lastCode.split('/').pop());
        counter = lastNumber + 1;
    }

    const newCounter = counter.toString().padStart(5, '0'); 
    return prefix + newCounter;
}

module.exports = { generateKodeBarang };