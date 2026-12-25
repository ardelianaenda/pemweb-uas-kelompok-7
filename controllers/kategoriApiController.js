const kategoriModel = require('../models/kategoriModel');

exports.index = async (req, res) => {
    try {
        const q = typeof req.query.q === 'string'
            ? req.query.q.trim()
            : '';

        const kategori = await kategoriModel.getAllKategori(q);

        return res.status(200).json({
            sukses: true,
            pesan: 'Data kategori berhasil dimuat.',
            total: kategori.length,
            data: kategori
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            sukses: false,
            pesan: 'Gagal memuat data kategori.'
        });
    }
};
function ambilIdKategori(req) {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return null;
    }

    return id;
}

exports.detail = async (req, res) => {
    try {
        const id = ambilIdKategori(req);

        if (!id) {
            return res.status(404).json({
                sukses: false,
                pesan: 'ID kategori tidak valid.'
            });
        }

        const kategori = await kategoriModel.getKategoriById(id);

        if (!kategori) {
            return res.status(404).json({
                sukses: false,
                pesan: 'Kategori tidak ditemukan.'
            });
        }

        return res.status(200).json({
            sukses: true,
            pesan: 'Detail kategori berhasil dimuat.',
            total: 1,
            data: kategori
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            sukses: false,
            pesan: 'Gagal memuat detail kategori.'
        });
    }
};
function validasiPayloadKategori(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return null;
    }

    if (typeof body.nama !== 'string') {
        return null;
    }

    if (
        body.deskripsi != null &&
        typeof body.deskripsi !== 'string'
    ) {
        return null;
    }

    const nama = body.nama.trim();
    const deskripsi = (body.deskripsi || '').trim();

    if (
        !nama ||
        nama.length > 100 ||
        deskripsi.length > 500
    ) {
        return null;
    }

    return {
        nama,
        deskripsi: deskripsi || null
    };
}
exports.store = async (req, res) => {
    try {
        const payload = validasiPayloadKategori(req.body);

        if (!payload) {
            return res.status(400).json({
                sukses: false,
                pesan: 'Nama kategori wajib berupa teks, maksimal 100 karakter. Deskripsi opsional, maksimal 500 karakter.'
            });
        }

        const { nama, deskripsi } = payload;

        const insertId = await kategoriModel.createKategori(
            nama,
            deskripsi
        );

        return res.status(201).json({
            sukses: true,
            pesan: 'Kategori berhasil ditambahkan.',
            total: 1,
            insertId,
            data: {
                id: insertId,
                nama,
                deskripsi
            }
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({
                sukses: false,
                pesan: 'Nama kategori sudah digunakan.'
            });
        }

        return res.status(500).json({
            sukses: false,
            pesan: 'Gagal menambahkan kategori.'
        });
    }
};
exports.update = async (req, res) => {
    try {
        const id = ambilIdKategori(req);

        if (!id) {
            return res.status(404).json({
                sukses: false,
                pesan: 'ID kategori tidak valid.'
            });
        }

        const payload = validasiPayloadKategori(req.body);

        if (!payload) {
            return res.status(400).json({
                sukses: false,
                pesan: 'Nama kategori wajib berupa teks, maksimal 100 karakter. Deskripsi opsional, maksimal 500 karakter.'
            });
        }

        const kategori = await kategoriModel.getKategoriById(id);

        if (!kategori) {
            return res.status(404).json({
                sukses: false,
                pesan: 'Kategori tidak ditemukan.'
            });
        }

        const { nama, deskripsi } = payload;

        await kategoriModel.updateKategori(
            id,
            nama,
            deskripsi
        );

        const kategoriTerbaru =
            await kategoriModel.getKategoriById(id);

        if (!kategoriTerbaru) {
            return res.status(404).json({
                sukses: false,
                pesan: 'Kategori tidak ditemukan.'
            });
        }

        return res.status(200).json({
            sukses: true,
            pesan: 'Kategori berhasil diperbarui.',
            total: 1,
            data: kategoriTerbaru
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({
                sukses: false,
                pesan: 'Nama kategori sudah digunakan.'
            });
        }

        return res.status(500).json({
            sukses: false,
            pesan: 'Gagal memperbarui kategori.'
        });
    }
};
exports.destroy = async (req, res) => {
    try {
        const id = ambilIdKategori(req);

        if (!id) {
            return res.status(404).json({
                sukses: false,
                pesan: 'ID kategori tidak valid.'
            });
        }

        const affectedRows =
            await kategoriModel.deleteKategori(id);

        if (affectedRows === 0) {
            return res.status(404).json({
                sukses: false,
                pesan: 'Kategori tidak ditemukan.'
            });
        }

        return res.status(200).json({
            sukses: true,
            pesan: 'Kategori berhasil dihapus.',
            total: 1,
            data: {
                id: id
            }
        });

    } catch (error) {
        console.error(error);

        if (
            error.code === 'ER_ROW_IS_REFERENCED_2' ||
            error.code === 'ER_ROW_IS_REFERENCED'
        ) {
            return res.status(409).json({
                sukses: false,
                pesan: 'Kategori tidak dapat dihapus karena masih digunakan oleh menu cafe.'
            });
        }

        return res.status(500).json({
            sukses: false,
            pesan: 'Gagal menghapus kategori.'
        });
    }
};