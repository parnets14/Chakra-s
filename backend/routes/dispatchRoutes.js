const router = require('express').Router();
const ctrl = require('../controllers/dispatchController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', ctrl.getAll);
router.post('/', ctrl.create);
router.put('/:id/pod', ctrl.updatePOD);

module.exports = router;
