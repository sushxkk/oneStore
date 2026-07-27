const express = require('express');
const router = express.Router();
const { ensureAdmin, ensureAdminView } = require('../middleware/auth');
const { body } = require('express-validator');
const adminController = require('../controllers/adminController');

router.get('/dashboard', ensureAdminView, adminController.renderDashboard);

router.get('/orders-view', ensureAdminView, adminController.renderOrdersView);

router.post('/products', ensureAdmin, adminController.validateProductCreate, adminController.createProduct);

router.put('/products/:id', ensureAdmin, adminController.validateProductUpdate, adminController.updateProduct);

router.delete('/products/:id', ensureAdmin, adminController.deleteProduct);

router.get('/orders', ensureAdmin, adminController.getOrders);

router.put('/orders/:id/status', ensureAdmin, [body('status').isIn(['placed', 'processing', 'shipped', 'out for delivery', 'delivered', 'cancelled']).withMessage('Invalid status')], adminController.updateOrderStatus);

router.get('/orders/:id', ensureAdmin, adminController.getOrderById);

module.exports = router;