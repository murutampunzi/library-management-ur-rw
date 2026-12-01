const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const announcementController = require('../controllers/announcementController');

const router = express.Router();

router.get('/', authenticate, announcementController.list);
router.post('/', authenticate, authorize('super_admin', 'librarian'), announcementController.create);
router.put('/:id', authenticate, authorize('super_admin', 'librarian'), announcementController.update);
router.delete('/:id', authenticate, authorize('super_admin'), announcementController.remove);

module.exports = router;
