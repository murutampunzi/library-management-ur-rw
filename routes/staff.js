const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const staffController = require('../controllers/staffController');

const router = express.Router();

router.get('/', authenticate, authorize('super_admin'), staffController.list);
router.post('/', authenticate, authorize('super_admin'), staffController.create);
router.put('/:id', authenticate, authorize('super_admin'), staffController.update);

module.exports = router;
