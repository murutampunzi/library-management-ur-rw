const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const returnController = require('../controllers/returnController');

const router = express.Router();

router.get('/', authenticate, authorize('super_admin', 'librarian'), returnController.list);
router.post('/process', authenticate, authorize('super_admin', 'librarian'), returnController.processReturn);

module.exports = router;
