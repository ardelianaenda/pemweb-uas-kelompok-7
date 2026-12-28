const express = require('express');
const router = express.Router();
const mejaApiController = require('../controllers/mejaApiController');

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// GET semua meja dan pencarian
router.get('/', asyncHandler(mejaApiController.index));

// GET detail meja
router.get('/:id', asyncHandler(mejaApiController.detail));

// POST tambah meja
router.post('/', asyncHandler(mejaApiController.tambah));

// PUT edit meja
router.put('/:id', asyncHandler(mejaApiController.edit));

// DELETE hapus meja
router.delete('/:id', asyncHandler(mejaApiController.hapus));

// Endpoint API tidak ditemukan
router.use((req, res) => {
  return res.status(404).json({
    sukses: false,
    pesan: 'Endpoint API meja tidak ditemukan.'
  });
});

module.exports = router;