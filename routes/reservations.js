const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const reservationController = require('../controllers/reservationController');

const router = express.Router();

router.get('/', authenticate, authorize('super_admin', 'librarian'), reservationController.list);
router.post('/', authenticate, reservationController.create);
router.delete('/:id', authenticate, reservationController.cancel);

module.exports = router;
