
const pelangganModel = require('../models/pelangganModel');

// Validasi ID pelanggan
function validasiId(id) {
  const angka = Number(id);

  if (!Number.isSafeInteger(angka) || angka <= 0) {
    return null;
  }

  return angka;
}

// Validasi input pelanggan di server
function validasiPelanggan(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return null;
  }

  if (
    typeof body.nama !== 'string' ||
    typeof body.no_hp !== 'string'
  ) {
    return null;
  }

  const nama = body.nama.trim();
  const no_hp = body.no_hp.trim();

  const regexNama = /^[\p{L} .'-]{2,100}$/u;
  const regexHP = /^08\d{8,13}$/;

  if (!regexNama.test(nama) || !regexHP.test(no_hp)) {
    return null;
  }

  return { nama, no_hp };
}

// GET - Menampilkan dan mencari pelanggan
exports.index = async (req, res) => {
  try {
    const q = typeof req.query.q === 'string'
      ? req.query.q.trim()
      : '';

    const pelanggan = await pelangganModel.getAllPelanggan(q);

    return res.status(200).json({
      sukses: true,
      pesan: 'Data pelanggan berhasil dimuat.',
      total: pelanggan.length,
      data: pelanggan
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      sukses: false,
      pesan: 'Gagal memuat data pelanggan.'
    });
  }
};

// GET - Menampilkan detail pelanggan
exports.detail = async (req, res) => {
  try {
    const id = validasiId(req.params.id);

    if (!id) {
      return res.status(404).json({
        sukses: false,
        pesan: 'ID pelanggan tidak valid.'
      });
    }

    const pelanggan = await pelangganModel.getPelangganById(id);

    if (!pelanggan) {
      return res.status(404).json({
        sukses: false,
        pesan: 'Pelanggan tidak ditemukan.'
      });
    }

    return res.status(200).json({
      sukses: true,
      pesan: 'Detail pelanggan berhasil dimuat.',
      total: 1,
      data: pelanggan
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      sukses: false,
      pesan: 'Gagal memuat detail pelanggan.'
    });
  }
};

// POST - Menambahkan pelanggan
exports.store = async (req, res) => {
  try {
    const payload = validasiPelanggan(req.body);

    if (!payload) {
      return res.status(400).json({
        sukses: false,
        pesan: 'Nama harus 2-100 karakter yang valid dan nomor HP harus diawali 08 dengan panjang 10-15 digit.'
      });
    }

    const { nama, no_hp } = payload;

    const result = await pelangganModel.tambahPelanggan(
      nama,
      no_hp
    );

    return res.status(201).json({
      sukses: true,
      pesan: 'Pelanggan berhasil ditambahkan.',
      total: 1,
      insertId: result.insertId,
      data: {
        id: result.insertId,
        nama,
        no_hp
      }
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      sukses: false,
      pesan: 'Gagal menambahkan pelanggan.'
    });
  }
};

// PUT - Memperbarui pelanggan
exports.update = async (req, res) => {
  try {
    const id = validasiId(req.params.id);

    if (!id) {
      return res.status(404).json({
        sukses: false,
        pesan: 'ID pelanggan tidak valid.'
      });
    }

    const payload = validasiPelanggan(req.body);

    if (!payload) {
      return res.status(400).json({
        sukses: false,
        pesan: 'Nama atau nomor HP tidak valid.'
      });
    }

    const pelanggan = await pelangganModel.getPelangganById(id);

    if (!pelanggan) {
      return res.status(404).json({
        sukses: false,
        pesan: 'Pelanggan tidak ditemukan.'
      });
    }

    const { nama, no_hp } = payload;

    await pelangganModel.updatePelanggan(
      id,
      nama,
      no_hp
    );

    const pelangganTerbaru =
      await pelangganModel.getPelangganById(id);

    if (!pelangganTerbaru) {
      return res.status(404).json({
        sukses: false,
        pesan: 'Pelanggan tidak ditemukan.'
      });
    }

    return res.status(200).json({
      sukses: true,
      pesan: 'Pelanggan berhasil diperbarui.',
      total: 1,
      data: pelangganTerbaru
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      sukses: false,
      pesan: 'Gagal memperbarui pelanggan.'
    });
  }
};

// DELETE - Menghapus pelanggan
exports.destroy = async (req, res) => {
  try {
    const id = validasiId(req.params.id);

    if (!id) {
      return res.status(404).json({
        sukses: false,
        pesan: 'ID pelanggan tidak valid.'
      });
    }

    const result = await pelangganModel.hapusPelanggan(id);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        sukses: false,
        pesan: 'Pelanggan tidak ditemukan.'
      });
    }

    return res.status(200).json({
      sukses: true,
      pesan: 'Pelanggan berhasil dihapus.',
      total: 1,
      data: { id }
    });

  } catch (error) {
    console.error(error);

    if (
      error.code === 'ER_ROW_IS_REFERENCED_2' ||
      error.code === 'ER_ROW_IS_REFERENCED'
    ) {
      return res.status(409).json({
        sukses: false,
        pesan: 'Pelanggan tidak dapat dihapus karena masih digunakan dalam pesanan.'
      });
    }

    return res.status(500).json({
      sukses: false,
      pesan: 'Gagal menghapus pelanggan.'
    });
  }
};
