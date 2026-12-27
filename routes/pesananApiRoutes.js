const express = require('express');
const router = express.Router();

const controller = require(
  '../controllers/pesananApiController'
);

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(
    fn(req, res, next)
  ).catch(next);
};

// READ semua pesanan
router.get('/', asyncHandler(controller.getAll));

// Pilihan dropdown
router.get('/options', asyncHandler(controller.getOptions));

// READ detail pesanan
router.get('/:id', asyncHandler(controller.getById));

// CREATE
router.post('/', asyncHandler(controller.create));

// UPDATE
router.put('/:id', asyncHandler(controller.update));

// DELETE
router.delete('/:id', asyncHandler(controller.remove));

module.exports = router;