const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middleware/auth');
const orderController = require('../controllers/orderController');

router.use(ensureAuthenticated);

router.post('/', orderController.placeOrder);

router.get('/', orderController.getMyOrders);

router.get('/:id', orderController.getMyOrderById);

module.exports = router;