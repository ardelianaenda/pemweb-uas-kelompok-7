
const Menu = require('../models/menuModel');

function validId(value) {
  const teks = String(value ?? '');
  const angka = Number(teks);

  if (!/^[1-9]\d*$/.test(teks) ||
      !Number.isSafeInteger(angka)) {
    return null;
  }

  return angka;
}

function validasi(body) {
  if (!body || typeof body !== 'object' ||
      Array.isArray(body)) {
    return null;
  }

  if (typeof body.nama !== 'string') {
    return null;
  }

  if (body.gambar != null &&
      typeof body.gambar !== 'string') {
    return null;
  }

  const nama = body.nama.trim();
  const kategori_id = validId(body.kategori_id);
  const harga = String(body.harga ?? '').trim();
  const stokTeks = String(body.stok ?? '').trim();
  const stok = Number(stokTeks);
  const gambar = String(body.gambar ?? '').trim();

  if (!nama || nama.length > 100) return null;
  if (!kategori_id) return null;

  if (!/^(0|[1-9]\d{0,7})(\.\d{1,2})?$/.test(harga)) {
    return null;
  }

  if (!/^(0|[1-9]\d*)$/.test(stokTeks) ||
      !Number.isSafeInteger(stok) ||
      stok > 2147483647) {
    return null;
  }

  if (gambar &&
      !/^\/images\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(gambar)) {
    return null;
  }

  return {
    nama,
    kategori_id,
    harga,
    stok,
    gambar: gambar || null
  };
}

// GET /api/menu
exports.index = async (req, res) => {
  try {
    const q = typeof req.query.q === 'string'
      ? req.query.q.trim()
      : '';

    const menus = await Menu.getAll(q);

    return res.status(200).json({
      sukses: true,
      pesan: 'Data menu berhasil dimuat.',
      total: menus.length,
      data: menus
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      sukses: false,
      pesan: 'Gagal memuat data menu.'
    });
  }
};

// GET /api/menu/:id
exports.detail = async (req, res) => {
  try {
    const id = validId(req.params.id);

    if (!id) {
      return res.status(404).json({
        sukses: false,
        pesan: 'ID menu tidak valid.'
      });
    }

    const menu = await Menu.getById(id);

    if (!menu) {
      return res.status(404).json({
        sukses: false,
        pesan: 'Menu tidak ditemukan.'
      });
    }

    return res.status(200).json({
      sukses: true,
      pesan: 'Detail menu berhasil dimuat.',
      total: 1,
      data: menu
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      sukses: false,
      pesan: 'Gagal memuat detail menu.'
    });
  }
};

// POST /api/menu
exports.store = async (req, res) => {
  try {
    const data = validasi(req.body);

    if (!data) {
      return res.status(400).json({
        sukses: false,
        pesan: 'Data menu tidak valid. Periksa semua kolom.'
      });
    }

    if (!(await Menu.kategoriExists(data.kategori_id))) {
      return res.status(400).json({
        sukses: false,
        pesan: 'Kategori tidak ditemukan.'
      });
    }

    const result = await Menu.create(data);
    const menuBaru = await Menu.getById(result.insertId);

    return res.status(201).json({
      sukses: true,
      pesan: 'Menu berhasil ditambahkan.',
      total: 1,
      insertId: result.insertId,
      data: menuBaru
    });

  } catch (error) {
    console.error(error);

    if (error.code === 'ER_DUP_ENTRY' ||
        error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({
        sukses: false,
        pesan: 'Data menu duplikat atau kategori tidak valid.'
      });
    }

    return res.status(500).json({
      sukses: false,
      pesan: 'Gagal menambahkan menu.'
    });
  }
};

// PUT /api/menu/:id
exports.update = async (req, res) => {
  try {
    const id = validId(req.params.id);

    if (!id) {
      return res.status(404).json({
        sukses: false,
        pesan: 'ID menu tidak valid.'
      });
    }

    const data = validasi(req.body);

    if (!data) {
      return res.status(400).json({
        sukses: false,
        pesan: 'Data menu tidak valid. Periksa semua kolom.'
      });
    }

    const menu = await Menu.getById(id);

    if (!menu) {
      return res.status(404).json({
        sukses: false,
        pesan: 'Menu tidak ditemukan.'
      });
    }

    if (!(await Menu.kategoriExists(data.kategori_id))) {
      return res.status(400).json({
        sukses: false,
        pesan: 'Kategori tidak ditemukan.'
      });
    }

    await Menu.update(id, data);

    const menuTerbaru = await Menu.getById(id);

    if (!menuTerbaru) {
      return res.status(404).json({
        sukses: false,
        pesan: 'Menu tidak ditemukan.'
      });
    }

    return res.status(200).json({
      sukses: true,
      pesan: 'Menu berhasil diperbarui.',
      total: 1,
      data: menuTerbaru
    });

  } catch (error) {
    console.error(error);

    if (error.code === 'ER_DUP_ENTRY' ||
        error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({
        sukses: false,
        pesan: 'Data menu duplikat atau kategori tidak valid.'
      });
    }

    return res.status(500).json({
      sukses: false,
      pesan: 'Gagal memperbarui menu.'
    });
  }
};

// DELETE /api/menu/:id
exports.destroy = async (req, res) => {
  try {
    const id = validId(req.params.id);

    if (!id) {
      return res.status(404).json({
        sukses: false,
        pesan: 'ID menu tidak valid.'
      });
    }

    const result = await Menu.remove(id);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        sukses: false,
        pesan: 'Menu tidak ditemukan.'
      });
    }

    return res.status(200).json({
      sukses: true,
      pesan: 'Menu berhasil dihapus.',
      total: 1,
      data: { id }
    });

  } catch (error) {
    console.error(error);

    if (error.code === 'ER_ROW_IS_REFERENCED_2' ||
        error.code === 'ER_ROW_IS_REFERENCED' ||
        error.errno === 1451) {
      return res.status(409).json({
        sukses: false,
        pesan: 'Menu tidak dapat dihapus karena masih digunakan pada pesanan.'
      });
    }

    return res.status(500).json({
      sukses: false,
      pesan: 'Gagal menghapus menu.'
    });
  }
};
