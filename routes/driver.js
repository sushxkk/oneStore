const express = require('express');
const router = express.Router();
const { ensureDriver, ensureDriverView } = require('../middleware/auth');
const driverController = require('../controllers/driverController');

router.get('/orders', ensureDriverView, driverController.renderOrdersView);

router.get('/api/orders', ensureDriver, driverController.getShippedOrders);
router.put('/api/orders/:id/status', ensureDriver, driverController.updateOrderStatus);

module.exports = router;


