const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const categoryController = require('../controllers/categoryController');

const router = express.Router();

router.get('/', authenticate, categoryController.list);
router.get('/:id', authenticate, categoryController.getById);
router.get('/:id/subcategories', authenticate, categoryController.subcategories);
router.post('/', authenticate, authorize('super_admin', 'librarian'), categoryController.create);
router.put('/:id', authenticate, authorize('super_admin', 'librarian'), categoryController.update);
router.delete('/:id', authenticate, authorize('super_admin'), categoryController.remove);

module.exports = router;
