const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const bookController = require('../controllers/bookController');
const { handleUpload } = require('../middleware/upload');

const router = express.Router();

router.get('/', bookController.list);
router.get('/search', bookController.search);
router.get('/:id', bookController.getById);
router.post('/', authenticate, authorize('super_admin', 'librarian'), handleUpload, bookController.create);
router.put('/:id', authenticate, authorize('super_admin', 'librarian'), handleUpload, bookController.update);
router.delete('/:id', authenticate, authorize('super_admin'), bookController.remove);

module.exports = router;
