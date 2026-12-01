const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const fineController = require('../controllers/fineController');

const router = express.Router();

router.get('/', authenticate, fineController.list);
router.get('/:id', authenticate, fineController.getById);
router.post('/', authenticate, authorize('super_admin', 'librarian'), fineController.create);
router.patch('/:id/status', authenticate, authorize('super_admin', 'librarian'), fineController.updateStatus);

module.exports = router;
