const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const publisherController = require('../controllers/publisherController');

const router = express.Router();

router.get('/', authenticate, publisherController.list);
router.get('/:id', authenticate, publisherController.getById);
router.post('/', authenticate, authorize('super_admin', 'librarian'), publisherController.create);
router.put('/:id', authenticate, authorize('super_admin', 'librarian'), publisherController.update);
router.delete('/:id', authenticate, authorize('super_admin'), publisherController.remove);

module.exports = router;
