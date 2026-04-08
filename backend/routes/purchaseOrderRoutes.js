const router = require('express').Router();
const ctrl = require('../controllers/purchaseOrderController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);
router.post('/', authorize('super_admin', 'purchase_manager'), ctrl.create);
router.put('/:id', ctrl.update);
router.post('/:id/approve', authorize('super_admin', 'management'), ctrl.approve);

module.exports = router;
