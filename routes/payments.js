const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middleware/auth');
const paymentsController = require('../controllers/paymentsController');

router.use(ensureAuthenticated);

router.get('/razorpay/key', paymentsController.getPublicKey);

router.post('/razorpay/order', paymentsController.createOrder);

router.post('/razorpay/verify', paymentsController.verifyPayment);

module.exports = router;


