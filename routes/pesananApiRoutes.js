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

// READ semua pesanan dan pencarian
router.get(
  '/',
  asyncHandler(controller.getAll)
);

// READ detail pesanan
router.get(
  '/:id',
  asyncHandler(controller.getById)
);

// CREATE pesanan
router.post(
  '/',
  asyncHandler(controller.create)
);

// UPDATE pesanan
router.put(
  '/:id',
  asyncHandler(controller.update)
);

// DELETE pesanan
router.delete(
  '/:id',
  asyncHandler(controller.remove)
);

module.exports = router;