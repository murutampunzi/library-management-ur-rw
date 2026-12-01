const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const auditLogController = require('../controllers/auditLogController');

const router = express.Router();

router.get('/', authenticate, authorize('super_admin'), auditLogController.list);

module.exports = router;
