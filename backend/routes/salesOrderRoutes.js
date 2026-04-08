const router = require('express').Router();
const ctrl = require('../controllers/salesOrderController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);
router.post('/', ctrl.create);
router.put('/:id/status', ctrl.updateStatus);

module.exports = router;
