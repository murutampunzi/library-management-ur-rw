const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const settingController = require('../controllers/settingController');

const router = express.Router();

router.get('/', authenticate, settingController.getAll);
router.put('/', authenticate, authorize('super_admin'), settingController.update);

module.exports = router;
