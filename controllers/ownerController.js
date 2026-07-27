const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Order = require('../models/Order');

exports.renderAdminsView = (req, res) => {
  res.render('owner/admins', { title: 'Admin Management' });
};

exports.renderCustomersView = (req, res) => {
  res.render('owner/customers', { title: 'Customer Management' });
};

exports.renderDriversView = (req, res) => {
  res.render('owner/drivers', { title: 'Driver Management' });
};

exports.getAdmins = async (req, res) => {
  try {
    const admins = await User.find({ role: 'admin' }).select('-password').sort({ createdAt: -1 });
    res.json(admins);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.validateCreateAdmin = [
  body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

exports.createAdmin = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  try {
    const { username, email, password } = req.body;
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res.status(400).json({ error: 'Username or email already exists' });
    }
    const admin = new User({ username, email, password, role: 'admin', shippingAddress: { street: 'N/A', city: 'N/A', state: 'N/A', zipCode: 'N/A' } });
    await admin.save();
    const adminData = admin.toObject();
    delete adminData.password;
    res.status(201).json({ message: 'Admin created successfully', admin: adminData });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteAdmin = async (req, res) => {
  try {
    const admin = await User.findById(req.params.id);
    if (!admin) { return res.status(404).json({ error: 'Admin not found' }); }
    if (admin.role !== 'admin') { return res.status(400).json({ error: 'User is not an admin' }); }
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Admin deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getCustomers = async (req, res) => {
  try {
    const customers = await User.find({ role: 'customer' }).select('-password').sort({ createdAt: -1 });
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getCustomerDetails = async (req, res) => {
  try {
    const customer = await User.findOne({ _id: req.params.id, role: 'customer' }).select('-password');
    if (!customer) { return res.status(404).json({ error: 'Customer not found' }); }
    const orders = await Order.find({ customer: customer._id }).sort({ orderDate: -1 });
    res.json({ customer, orders });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getDrivers = async (req, res) => {
  try {
    const drivers = await User.find({ role: 'driver' }).select('-password').sort({ createdAt: -1 });
    res.json(drivers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.validateCreateDriver = [
  body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

exports.createDriver = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  try {
    const { username, email, password } = req.body;
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res.status(400).json({ error: 'Username or email already exists' });
    }
    const driver = new User({ username, email, password, role: 'driver', shippingAddress: { street: 'N/A', city: 'N/A', state: 'N/A', zipCode: 'N/A' } });
    await driver.save();
    const driverData = driver.toObject();
    delete driverData.password;
    res.status(201).json({ message: 'Driver created successfully', driver: driverData });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteDriver = async (req, res) => {
  try {
    const driver = await User.findById(req.params.id);
    if (!driver) { return res.status(404).json({ error: 'Driver not found' }); }
    if (driver.role !== 'driver') { return res.status(400).json({ error: 'User is not a driver' }); }
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Driver deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


