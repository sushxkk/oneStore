const express = require('express');
const router = express.Router();
const { ensureAuthenticated, ensureCustomer } = require('../middleware/auth');
const cartController = require('../controllers/cartController');

router.use(ensureAuthenticated);

router.get('/', cartController.getCart);

router.post('/', cartController.addToCart);

router.put('/:productId', cartController.updateCartItem);

router.delete('/:productId', cartController.removeFromCart);

module.exports = router;