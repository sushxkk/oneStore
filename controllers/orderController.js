const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

exports.placeOrder = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('cart.product');
    if (!user.cart || user.cart.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }
    const orderItems = [];
    let totalAmount = 0;
    for (const cartItem of user.cart) {
      if (!cartItem.product) {
        return res.status(400).json({ error: 'Some products in cart no longer exist' });
      }
      const product = await Product.findById(cartItem.product._id);
      if (product.stockQuantity < cartItem.quantity) {
        return res.status(400).json({ 
          error: `Insufficient stock for ${product.name}. Available: ${product.stockQuantity}`,
          product: product.name,
          available: product.stockQuantity
        });
      }
      orderItems.push({
        productId: product._id,
        name: product.name,
        quantity: cartItem.quantity,
        priceAtTimeOfOrder: product.price
      });
      totalAmount += product.price * cartItem.quantity;
    }
    for (const cartItem of user.cart) {
      const product = await Product.findById(cartItem.product._id);
      product.stockQuantity -= cartItem.quantity;
      await product.save();
    }
    const order = new Order({
      customer: user._id,
      items: orderItems,
      totalAmount,
      status: 'placed',
      shippingAddress: user.shippingAddress,
      paymentMethod: 'Cash on Delivery'
    });
    await order.save();
    user.cart = [];
    await user.save();
    res.status(201).json({ message: 'Order placed successfully', orderId: order._id, order });
  } catch (error) {
    console.error('Order placement error:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .sort({ orderDate: -1 })
      .populate('customer', 'username email phoneNumber');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getMyOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, customer: req.user._id })
      .populate('customer', 'username email phoneNumber');
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


