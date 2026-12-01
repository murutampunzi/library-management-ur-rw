const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const roleController = require('../controllers/roleController');

const router = express.Router();

router.get('/', authenticate, authorize('super_admin'), roleController.list);
router.get('/:id', authenticate, authorize('super_admin'), roleController.getById);
router.post('/', authenticate, authorize('super_admin'), roleController.create);
router.put('/:id', authenticate, authorize('super_admin'), roleController.update);
router.delete('/:id', authenticate, authorize('super_admin'), roleController.remove);
router.get('/:id/permissions', authenticate, authorize('super_admin'), roleController.permissions);
router.put('/:id/permissions', authenticate, authorize('super_admin'), roleController.setPermissions);

module.exports = router;
