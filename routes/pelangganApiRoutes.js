
const express = require('express');
const router = express.Router();

const pelangganApiController =
  require('../controllers/pelangganApiController');

// GET - Daftar dan pencarian pelanggan
router.get('/', pelangganApiController.index);

// GET - Detail pelanggan
router.get('/:id', pelangganApiController.detail);

// POST - Tambah pelanggan
router.post('/', pelangganApiController.store);

// PUT - Edit pelanggan
router.put('/:id', pelangganApiController.update);

// DELETE - Hapus pelanggan
router.delete('/:id', pelangganApiController.destroy);

module.exports = router;
