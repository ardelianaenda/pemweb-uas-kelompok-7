const express = require('express');
const router = express.Router();

const kategoriApiController =
    require('../controllers/kategoriApiController');

router.get('/', kategoriApiController.index);
router.get('/:id', kategoriApiController.detail);

module.exports = router;