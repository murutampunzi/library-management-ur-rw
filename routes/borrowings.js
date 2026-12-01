const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const borrowingController = require('../controllers/borrowingController');

const router = express.Router();

router.get('/', authenticate, authorize('super_admin', 'librarian'), borrowingController.list);
router.get('/:id', authenticate, borrowingController.getById);
router.post('/', authenticate, authorize('super_admin', 'librarian'), borrowingController.create);
router.get('/overdue/active', authenticate, authorize('super_admin', 'librarian'), borrowingController.getActiveOverdue);

module.exports = router;
