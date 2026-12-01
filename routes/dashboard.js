const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const dashboardController = require('../controllers/dashboardController');

const router = express.Router();

router.get('/admin', authenticate, authorize('super_admin'), dashboardController.adminStats);
router.get('/librarian', authenticate, authorize('super_admin', 'librarian'), dashboardController.librarianStats);
router.get('/member', authenticate, authorize('member'), dashboardController.memberStats);

module.exports = router;
