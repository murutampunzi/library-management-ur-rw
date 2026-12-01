const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const shelfController = require('../controllers/shelfController');

const router = express.Router();

router.get('/', authenticate, shelfController.list);
router.post('/', authenticate, authorize('super_admin', 'librarian'), shelfController.create);
router.put('/:id', authenticate, authorize('super_admin', 'librarian'), shelfController.update);
router.delete('/:id', authenticate, authorize('super_admin'), shelfController.remove);

module.exports = router;
