const pool = require('../config/database');

exports.getAllKategori = async (q = '') => {
    let sql = `
        SELECT id, nama, deskripsi
        FROM kategori
    `;

    const params = [];

    if (q) {
        sql += ' WHERE nama LIKE ? OR deskripsi LIKE ?';

        params.push(`%${q}%`, `%${q}%`);
    }

    sql += ' ORDER BY id DESC';

    const [rows] = await pool.execute(sql, params);

    return rows;
};

exports.createKategori = async (nama, deskripsi) => {
    const sql = `
        INSERT INTO kategori (nama, deskripsi)
        VALUES (?, ?)
    `;

    const [result] = await pool.execute(sql, [
        nama,
        deskripsi
    ]);

    return result.insertId;
};

exports.getKategoriById = async (id) => {
    const sql = `
        SELECT id, nama, deskripsi
        FROM kategori
        WHERE id = ?
    `;

    const [rows] = await pool.execute(sql, [id]);

    return rows[0] || null;
};

exports.updateKategori = async (id, nama, deskripsi) => {
    const sql = `
        UPDATE kategori
        SET nama = ?, deskripsi = ?
        WHERE id = ?
    `;

    const [result] = await pool.execute(sql, [
        nama,
        deskripsi,
        id
    ]);

    return result.affectedRows;
};

exports.deleteKategori = async (id) => {
    const sql = `
        DELETE FROM kategori
        WHERE id = ?
    `;

    const [result] = await pool.execute(sql, [id]);

    return result.affectedRows;
};