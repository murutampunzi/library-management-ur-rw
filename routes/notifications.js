const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const notificationController = require('../controllers/notificationController');

const router = express.Router();

router.get('/', authenticate, notificationController.list);
router.patch('/:id/read', authenticate, notificationController.markRead);
router.get('/unread-count', authenticate, notificationController.unreadCount);

module.exports = router;
