const mejaModel = require('../models/mejaModel');

const daftarStatus = ['tersedia', 'terisi', 'reservasi'];

// VALIDASI ID
function ambilId(req) {
  const value = req.params.id;

  if (!/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const id = Number(value);

  if (!Number.isSafeInteger(id) || id > 2147483647) {
    return null;
  }

  return id;
}

// VALIDASI SERVER
function validasiMeja(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Data request tidak valid.' };
  }

  const nomor_meja =
    typeof body.nomor_meja === 'string'
      ? body.nomor_meja.trim()
      : '';

  const kapasitasInput =
    typeof body.kapasitas === 'number' ||
    typeof body.kapasitas === 'string'
      ? String(body.kapasitas).trim()
      : '';

  const kapasitas = Number(kapasitasInput);

  const status =
    typeof body.status === 'string'
      ? body.status.trim().toLowerCase()
      : '';

  const nomorRegex =
    /^[A-Za-z0-9]+(?:[- ][A-Za-z0-9]+)*$/;

  const kapasitasRegex = /^[1-9]\d*$/;

  if (!nomorRegex.test(nomor_meja) || nomor_meja.length > 10) {
    return {
      error: 'Nomor meja harus valid dan maksimal 10 karakter.'
    };
  }

  if (
    !kapasitasRegex.test(kapasitasInput) ||
    !Number.isSafeInteger(kapasitas) ||
    kapasitas > 2147483647
  ) {
    return {
      error: 'Kapasitas harus berupa bilangan bulat positif yang valid.'
    };
  }

  if (!daftarStatus.includes(status)) {
    return { error: 'Status meja tidak valid.' };
  }

  return {
    data: {
      nomor_meja,
      kapasitas,
      status
    }
  };
}

// GET /api/meja?q=...
async function index(req, res) {
  const q = req.query.q ?? '';

  if (typeof q !== 'string' || q.length > 100) {
    return res.status(400).json({
      sukses: false,
      pesan: 'Parameter pencarian tidak valid.'
    });
  }

  const data = await mejaModel.getAllMeja(q.trim());

  return res.status(200).json({
    sukses: true,
    pesan: 'Data meja berhasil dimuat.',
    total: data.length,
    data
  });
}

// GET /api/meja/:id
async function detail(req, res) {
  const id = ambilId(req);

  if (!id) {
    return res.status(404).json({
      sukses: false,
      pesan: 'ID meja tidak ditemukan.'
    });
  }

  const data = await mejaModel.getMejaById(id);

  if (!data) {
    return res.status(404).json({
      sukses: false,
      pesan: 'Meja tidak ditemukan.'
    });
  }

  return res.status(200).json({
    sukses: true,
    pesan: 'Detail meja berhasil dimuat.',
    data
  });
}

// POST /api/meja
async function tambah(req, res) {
  const hasil = validasiMeja(req.body);

  if (hasil.error) {
    return res.status(400).json({
      sukses: false,
      pesan: hasil.error
    });
  }

  const result = await mejaModel.createMeja(hasil.data);

  const data = await mejaModel.getMejaById(result.insertId);

  return res.status(201).json({
    sukses: true,
    pesan: 'Meja berhasil ditambahkan.',
    insertId: result.insertId,
    data
  });
}

// PUT /api/meja/:id
async function edit(req, res) {
  const id = ambilId(req);

  if (!id) {
    return res.status(404).json({
      sukses: false,
      pesan: 'Meja tidak ditemukan.'
    });
  }

  const hasil = validasiMeja(req.body);

  if (hasil.error) {
    return res.status(400).json({
      sukses: false,
      pesan: hasil.error
    });
  }

  const meja = await mejaModel.getMejaById(id);

  if (!meja) {
    return res.status(404).json({
      sukses: false,
      pesan: 'Meja tidak ditemukan.'
    });
  }

  await mejaModel.updateMeja(id, hasil.data);

  const data = await mejaModel.getMejaById(id);

  if (!data) {
    return res.status(404).json({
      sukses: false,
      pesan: 'Meja tidak ditemukan.'
    });
  }

  return res.status(200).json({
    sukses: true,
    pesan: 'Meja berhasil diperbarui.',
    data
  });
}

// DELETE /api/meja/:id
async function hapus(req, res) {
  const id = ambilId(req);

  if (!id) {
    return res.status(404).json({
      sukses: false,
      pesan: 'Meja tidak ditemukan.'
    });
  }

  const result = await mejaModel.deleteMeja(id);

  if (result.affectedRows === 0) {
    return res.status(404).json({
      sukses: false,
      pesan: 'Meja tidak ditemukan.'
    });
  }

  return res.status(200).json({
    sukses: true,
    pesan: 'Meja berhasil dihapus.',
    data: { id }
  });
}

// ERROR HANDLER KHUSUS API MEJA
function apiErrorHandler(error, req, res, next) {
  console.error(error);

  if (res.headersSent) {
    return next(error);
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      sukses: false,
      pesan: 'Format JSON tidak valid.'
    });
  }

  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(400).json({
      sukses: false,
      pesan: 'Nomor meja sudah digunakan.'
    });
  }

  if (
    error.code === 'ER_ROW_IS_REFERENCED_2' ||
    error.code === 'ER_ROW_IS_REFERENCED'
  ) {
    return res.status(409).json({
      sukses: false,
      pesan: 'Meja masih digunakan dalam pesanan.'
    });
  }

  return res.status(500).json({
    sukses: false,
    pesan: 'Terjadi kesalahan pada server.'
  });
}

module.exports = {
  index,
  detail,
  tambah,
  edit,
  hapus,
  apiErrorHandler
};