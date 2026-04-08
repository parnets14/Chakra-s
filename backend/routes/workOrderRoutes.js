const router = require('express').Router();
const ctrl = require('../controllers/workOrderController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', ctrl.getAll);
router.post('/', authorize('super_admin', 'production_manager'), ctrl.create);
router.put('/:id/status', authorize('super_admin', 'production_manager'), ctrl.updateStatus);

module.exports = router;
