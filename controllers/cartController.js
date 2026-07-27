const User = require('../models/User');
const Product = require('../models/Product');

exports.getCart = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('cart.product');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    user.cart = user.cart.filter(item => item.product != null);
    await user.save();
    res.json(user.cart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    if (!productId || !quantity || quantity < 1) {
      return res.status(400).json({ error: 'Invalid product ID or quantity' });
    }
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    if (product.stockQuantity < quantity) {
      return res.status(400).json({ error: 'Insufficient stock', available: product.stockQuantity });
    }
    const user = await User.findById(req.user._id);
    const existingItemIndex = user.cart.findIndex(item => item.product.toString() === productId);
    if (existingItemIndex > -1) {
      const newQuantity = user.cart[existingItemIndex].quantity + quantity;
      if (product.stockQuantity < newQuantity) {
        return res.status(400).json({ error: 'Insufficient stock for requested quantity', available: product.stockQuantity });
      }
      user.cart[existingItemIndex].quantity = newQuantity;
    } else {
      user.cart.push({ product: productId, quantity });
    }
    await user.save();
    await user.populate('cart.product');
    res.json({ message: 'Product added to cart', cart: user.cart });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;
    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: 'Quantity must be at least 1' });
    }
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    if (product.stockQuantity < quantity) {
      return res.status(400).json({ error: 'Insufficient stock', available: product.stockQuantity });
    }
    const user = await User.findById(req.user._id);
    const cartItem = user.cart.find(item => item.product.toString() === productId);
    if (!cartItem) {
      return res.status(404).json({ error: 'Product not in cart' });
    }
    cartItem.quantity = quantity;
    await user.save();
    await user.populate('cart.product');
    res.json({ message: 'Cart updated', cart: user.cart });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.user._id);
    user.cart = user.cart.filter(item => item.product.toString() !== productId);
    await user.save();
    await user.populate('cart.product');
    res.json({ message: 'Product removed from cart', cart: user.cart });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


