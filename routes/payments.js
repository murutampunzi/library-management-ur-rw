const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const paymentController = require('../controllers/paymentController');

const router = express.Router();

router.get('/', authenticate, paymentController.list);
router.post('/', authenticate, authorize('super_admin', 'librarian'), paymentController.create);

module.exports = router;
