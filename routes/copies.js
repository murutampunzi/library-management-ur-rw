const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const copyController = require('../controllers/copyController');

const router = express.Router();

router.get('/', authenticate, copyController.list);
router.post('/', authenticate, authorize('super_admin', 'librarian'), copyController.create);
router.put('/:id', authenticate, authorize('super_admin', 'librarian'), copyController.update);
router.patch('/:id/status', authenticate, authorize('super_admin', 'librarian'), copyController.setStatus);
router.delete('/:id', authenticate, authorize('super_admin'), copyController.remove);

module.exports = router;
