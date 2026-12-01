const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const authorController = require('../controllers/authorController');

const router = express.Router();

router.get('/', authenticate, authorController.list);
router.get('/:id', authenticate, authorController.getById);
router.post('/', authenticate, authorize('super_admin', 'librarian'), authorController.create);
router.put('/:id', authenticate, authorize('super_admin', 'librarian'), authorController.update);
router.delete('/:id', authenticate, authorize('super_admin'), authorController.remove);

module.exports = router;
