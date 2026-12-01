const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const inventoryController = require('../controllers/inventoryController');

const router = express.Router();

router.get('/', authenticate, authorize('super_admin', 'librarian'), inventoryController.list);
router.post('/', authenticate, authorize('super_admin', 'librarian'), inventoryController.create);
router.put('/:id/status', authenticate, authorize('super_admin', 'librarian'), inventoryController.updateStatus);
router.get('/:id/items', authenticate, inventoryController.items);
router.post('/:id/items', authenticate, authorize('super_admin', 'librarian'), inventoryController.addItem);

module.exports = router;
