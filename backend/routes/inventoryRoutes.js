const router = require('express').Router();
const ctrl = require('../controllers/inventoryController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', ctrl.getStock);
router.get('/low-stock', ctrl.getLowStock);
router.get('/ageing', ctrl.getAgeing);
router.get('/warehouses', ctrl.getWarehouses);
router.post('/warehouses', ctrl.createWarehouse);
router.post('/adjust', ctrl.adjustStock);
router.patch('/:id/defective', ctrl.markDefective);

// VI Connect / Vinculum integration
router.get('/vi-connect/stock-sync', ctrl.syncVinculum);
router.post('/vi-connect/warehouse-update', ctrl.warehouseUpdate);

module.exports = router;
