const express = require('express');
const router = express.Router();

const menuApiController =
  require('../controllers/menuApiController');

// READ
router.get('/', menuApiController.index);
router.get('/:id', menuApiController.detail);

// CREATE
router.post('/', menuApiController.store);

// UPDATE
router.put('/:id', menuApiController.update);

// DELETE
router.delete('/:id', menuApiController.destroy);

module.exports = router;