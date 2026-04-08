const router = require('express').Router();
const ctrl = require('../controllers/inventoryController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', ctrl.getStock);
router.get('/low-stock', ctrl.getLowStock);
router.post('/adjust', ctrl.adjustStock);

module.exports = router;
