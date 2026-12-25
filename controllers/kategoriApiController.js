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