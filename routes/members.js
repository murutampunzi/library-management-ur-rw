const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const memberController = require('../controllers/memberController');

const router = express.Router();

router.get('/', authenticate, authorize('super_admin', 'librarian'), memberController.list);
router.get('/:id', authenticate, memberController.getById);
router.post('/', authenticate, authorize('super_admin', 'librarian'), memberController.create);
router.put('/:id', authenticate, authorize('super_admin', 'librarian'), memberController.update);
router.patch('/:id/status', authenticate, authorize('super_admin', 'librarian'), memberController.setStatus);
router.delete('/:id', authenticate, authorize('super_admin'), memberController.remove);
router.get('/:id/borrowings', authenticate, memberController.borrowings);
router.get('/:id/fines', authenticate, memberController.fines);

module.exports = router;
