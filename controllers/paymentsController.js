const Razorpay = require('razorpay');
const crypto = require('crypto');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_XXXXXXXXXXXXXXXXXXXX';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || 'XXXXXXXXXXXXXXXXXXXX';
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

exports.getPublicKey = async (req, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_XXXXXXXXXXXXXXXXXXXX';
  res.json({ keyId });
};

exports.createOrder = async (req, res) => {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_XXXXXXXXXXXXXXXXXXXX';
    const keySecret = process.env.RAZORPAY_KEY_SECRET || 'XXXXXXXXXXXXXXXXXXXX';
    const usingPlaceholders = keyId.includes('XXXXXXXX') || keySecret.includes('XXXXXXXX');
    if (usingPlaceholders) {
      return res.status(400).json({
        error: 'Razorpay keys not configured',
        hint: 'Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env with your Test Mode keys'
      });
    }

    const user = await User.findById(req.user._id).populate('cart.product');
    if (!user || !user.cart || user.cart.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    let amountInPaise = 0;
    for (const cartItem of user.cart) {
      if (!cartItem.product) {
        return res.status(400).json({ error: 'Some products in cart no longer exist' });
      }
      const product = await Product.findById(cartItem.product._id);
      if (!product) {
        return res.status(400).json({ error: 'A product in your cart no longer exists' });
      }
      if (product.stockQuantity < cartItem.quantity) {
        return res.status(400).json({ 
          error: `Insufficient stock for ${product.name}. Available: ${product.stockQuantity}`
        });
      }
      const unitPrice = Number(product.price) || 0;
      amountInPaise += Math.round(unitPrice * 100) * cartItem.quantity;
    }

    if (amountInPaise < 100) {
      return res.status(400).json({ error: 'Order amount must be at least ₹1.00 to pay online' });
    }

    const razorpay = getRazorpayClient();
    const receipt = `rcpt_${req.user._id}_${Date.now()}`;
    const options = { amount: amountInPaise, currency: 'INR', receipt, payment_capture: 1 };
    const order = await razorpay.orders.create(options);

    return res.json({ orderId: order.id, amount: order.amount, currency: order.currency, receipt: order.receipt });
  } catch (error) {
    const message = (error && error.error && error.error.description) || error.message || 'Failed to create Razorpay order';
    console.error('Razorpay createOrder error:', message);
    res.status(500).json({ error: 'Failed to create Razorpay order', details: process.env.NODE_ENV === 'production' ? undefined : message });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing Razorpay verification fields' });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET || 'XXXXXXXXXXXXXXXXXXXX';
    const hmac = crypto.createHmac('sha256', keySecret);
    hmac.update(razorpay_order_id + '|' + razorpay_payment_id);
    const digest = hmac.digest('hex');

    if (digest !== razorpay_signature) {
      return res.status(400).json({ error: 'Payment verification failed' });
    }

    // Build order from current cart and persist as paid
    const user = await User.findById(req.user._id).populate('cart.product');
    if (!user || !user.cart || user.cart.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    const orderItems = [];
    let totalAmount = 0;
    for (const cartItem of user.cart) {
      const product = await Product.findById(cartItem.product._id);
      if (!product) {
        return res.status(400).json({ error: 'A product in your cart no longer exists' });
      }
      if (product.stockQuantity < cartItem.quantity) {
        return res.status(400).json({ error: `Insufficient stock for ${product.name}` });
      }
      orderItems.push({
        productId: product._id,
        name: product.name,
        quantity: cartItem.quantity,
        priceAtTimeOfOrder: product.price
      });
      totalAmount += product.price * cartItem.quantity;
    }

    // Deduct stock now that payment is successful
    for (const cartItem of user.cart) {
      const product = await Product.findById(cartItem.product._id);
      product.stockQuantity -= cartItem.quantity;
      await product.save();
    }

    const order = new Order({
      customer: user._id,
      items: orderItems,
      totalAmount,
      status: 'paid',
      shippingAddress: user.shippingAddress,
      paymentMethod: 'Online Payment'
    });
    await order.save();

    // Clear cart
    user.cart = [];
    await user.save();

    return res.json({ message: 'Payment verified and order created', orderId: order._id, order });
  } catch (error) {
    console.error('Razorpay verifyPayment error:', error);
    res.status(500).json({ error: 'Payment verification failed' });
  }
};


