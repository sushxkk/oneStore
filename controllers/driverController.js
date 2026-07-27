const Order = require('../models/Order');

exports.renderOrdersView = (req, res) => {
  res.render('driver/orders', { title: 'Driver Orders' });
};

exports.getShippedOrders = async (req, res) => {
  try {
    // Show orders that are either shipped or already out for delivery
    const orders = await Order.find({ status: { $in: ['shipped', 'out for delivery'] } })
      .sort({ orderDate: -1 })
      .populate('customer', 'username phoneNumber');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['out for delivery', 'delivered', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid status for driver' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Drivers can only transition orders currently shipped or out for delivery
    if (!['shipped', 'out for delivery'].includes(order.status)) {
      return res.status(400).json({ error: 'Order not eligible for driver update' });
    }

    order.status = status;
    order.statusHistory.push({ status, timestamp: new Date(), updatedBy: req.user._id });
    await order.save();
    res.json({ message: 'Order status updated', order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


