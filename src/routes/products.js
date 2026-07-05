const express = require('express');
const controller = require('../controllers/productController');
const { requireApiKey } = require('../middleware/auth');
const { validateProductPayload, validateStockAdjustment } = require('../middleware/validate');

const router = express.Router();

router.get('/', controller.list);
router.get('/categories', controller.listCategories);
router.get('/:id', controller.getOne);

router.post('/', requireApiKey, validateProductPayload(), controller.create);
router.put('/:id', requireApiKey, validateProductPayload(), controller.replace);
router.patch('/:id', requireApiKey, validateProductPayload({ partial: true }), controller.update);
router.patch('/:id/stock', requireApiKey, validateStockAdjustment, controller.adjustStock);
router.delete('/:id', requireApiKey, controller.remove);

module.exports = router;
