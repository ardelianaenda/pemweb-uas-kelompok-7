const Pesanan = require('../models/pesananModel');

const statusValid = [
  'baru',
  'diproses',
  'selesai',
  'dibatalkan'
];

// Validasi bilangan bulat positif
function validId(value) {
  if (
    typeof value !== 'number' &&
    typeof value !== 'string'
  ) {
    return null;
  }

  const teks = String(value);
  const angka = Number(teks);

  if (
    !/^[1-9]\d*$/.test(teks) ||
    !Number.isSafeInteger(angka) ||
    angka > 2147483647
  ) {
    return null;
  }

  return angka;
}

// Validasi payload dari client
function validasi(body) {
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body)
  ) {
    return null;
  }

  const menu_id = validId(body.menu_id);
  const pelanggan_id = validId(body.pelanggan_id);
  const meja_id = validId(body.meja_id);
  const jumlah = validId(body.jumlah);

  const status = typeof body.status === 'string'
    ? body.status.trim()
    : '';

  if (
    !menu_id ||
    !pelanggan_id ||
    !meja_id ||
    !jumlah ||
    !statusValid.includes(status)
  ) {
    return null;
  }

  return {
    menu_id,
    pelanggan_id,
    meja_id,
    jumlah,
    status
  };
}

// Pemeriksaan relasi database
async function pilihanAda(data) {
  const options = await Pesanan.getOptions();

  return (
    options.menu.some(
      m => Number(m.id) === data.menu_id
    ) &&
    options.pelanggan.some(
      p => Number(p.id) === data.pelanggan_id
    ) &&
    options.meja.some(
      m => Number(m.id) === data.meja_id
    )
  );
}

// GET /api/pesanan
exports.getAll = async (req, res) => {
  const q = req.query.q ?? '';

  if (typeof q !== 'string') {
    return res.status(400).json({
      sukses: false,
      pesan: 'Parameter pencarian tidak valid.'
    });
  }

  const data = await Pesanan.getAll(q.trim());

  return res.status(200).json({
    sukses: true,
    pesan: 'Data pesanan berhasil dimuat.',
    total: data.length,
    data
  });
};

// GET /api/pesanan/:id
exports.getById = async (req, res) => {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({
      sukses: false,
      pesan: 'ID pesanan tidak valid.'
    });
  }

  const data = await Pesanan.getById(id);

  if (!data) {
    return res.status(404).json({
      sukses: false,
      pesan: 'Pesanan tidak ditemukan.'
    });
  }

  return res.status(200).json({
    sukses: true,
    pesan: 'Detail pesanan berhasil dimuat.',
    data
  });
};

// POST /api/pesanan
exports.create = async (req, res) => {
  const data = validasi(req.body);

  if (!data) {
    return res.status(400).json({
      sukses: false,
      pesan: 'Data pesanan tidak valid.'
    });
  }

  if (!(await pilihanAda(data))) {
    return res.status(400).json({
      sukses: false,
      pesan: 'Menu, pelanggan, atau meja tidak ditemukan.'
    });
  }

  try {
    const result = await Pesanan.create(data);
    const pesananBaru = await Pesanan.getById(
      result.insertId
    );

    return res.status(201).json({
      sukses: true,
      pesan: 'Pesanan berhasil ditambahkan.',
      insertId: result.insertId,
      data: pesananBaru
    });

  } catch (error) {
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({
        sukses: false,
        pesan: 'Data relasi tidak valid.'
      });
    }

    throw error;
  }
};

// PUT /api/pesanan/:id
exports.update = async (req, res) => {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({
      sukses: false,
      pesan: 'ID pesanan tidak valid.'
    });
  }

  const existing = await Pesanan.getById(id);

  if (!existing) {
    return res.status(404).json({
      sukses: false,
      pesan: 'Pesanan tidak ditemukan.'
    });
  }

  const data = validasi(req.body);

  if (!data) {
    return res.status(400).json({
      sukses: false,
      pesan: 'Data pesanan tidak valid.'
    });
  }

  if (!(await pilihanAda(data))) {
    return res.status(400).json({
      sukses: false,
      pesan: 'Menu, pelanggan, atau meja tidak ditemukan.'
    });
  }

  try {
    await Pesanan.update(id, data);

    const pesananTerbaru = await Pesanan.getById(id);

    if (!pesananTerbaru) {
      return res.status(404).json({
        sukses: false,
        pesan: 'Pesanan tidak ditemukan.'
      });
    }

    return res.status(200).json({
      sukses: true,
      pesan: 'Pesanan berhasil diperbarui.',
      data: pesananTerbaru
    });

  } catch (error) {
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({
        sukses: false,
        pesan: 'Data relasi tidak valid.'
      });
    }

    throw error;
  }
};

// DELETE /api/pesanan/:id
exports.remove = async (req, res) => {
  const id = validId(req.params.id);

  if (!id) {
    return res.status(400).json({
      sukses: false,
      pesan: 'ID pesanan tidak valid.'
    });
  }

  const result = await Pesanan.remove(id);

  if (result.affectedRows === 0) {
    return res.status(404).json({
      sukses: false,
      pesan: 'Pesanan tidak ditemukan.'
    });
  }

  return res.status(200).json({
    sukses: true,
    pesan: 'Pesanan berhasil dihapus.',
    data: { id }
  });
};

// GET pilihan dropdown pesanan
exports.getOptions = async (req, res) => {
  const data = await Pesanan.getOptions();

  return res.status(200).json({
    sukses: true,
    pesan: 'Pilihan pesanan berhasil dimuat.',
    data
  });
};