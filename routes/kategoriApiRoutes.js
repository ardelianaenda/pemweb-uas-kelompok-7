const express = require('express');
const router = express.Router();

const kategoriApiController =
    require('../controllers/kategoriApiController');

router.get('/', kategoriApiController.index);
router.get('/:id', kategoriApiController.detail);

router.post('/', kategoriApiController.store);
router.put('/:id', kategoriApiController.update);
router.delete('/:id', kategoriApiController.destroy);

module.exports = router;