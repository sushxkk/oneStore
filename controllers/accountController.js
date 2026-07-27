const { body, validationResult } = require('express-validator');
const User = require('../models/User');

exports.renderAccount = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.render('customer/account', { title: 'My Account', user, errors: [], success: null });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.redirect('/');
  }
};

exports.validateAccountUpdate = [
  body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
  body('phoneNumber').matches(/^[6-9]\d{9}$/).withMessage('Please enter a valid 10-digit phone number'),
  body('street').notEmpty().withMessage('Street address is required'),
  body('city').notEmpty().withMessage('City is required'),
  body('state').notEmpty().withMessage('State is required'),
  body('zipCode').notEmpty().withMessage('Zip code is required')
];

exports.updateAccount = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    try {
      const user = await User.findById(req.user._id);
      return res.render('customer/account', { title: 'My Account', user, errors: errors.array(), success: null });
    } catch (error) {
      return res.status(500).json({ error: 'Error loading account page' });
    }
  }
  try {
    const { username, email, phoneNumber, street, city, state, zipCode, country } = req.body;
    const existingUser = await User.findOne({ $or: [{ username }, { email }], _id: { $ne: req.user._id } });
    if (existingUser) {
      const user = await User.findById(req.user._id);
      return res.render('customer/account', { title: 'My Account', user, errors: [{ msg: 'Username or email already exists' }], success: null });
    }
    const user = await User.findById(req.user._id);
    user.username = username;
    user.email = email;
    user.phoneNumber = phoneNumber;
    user.shippingAddress = { street, city, state, zipCode, country: country || 'India' };
    await user.save();
    const updatedUser = await User.findById(req.user._id);
    res.render('customer/account', { title: 'My Account', user: updatedUser, errors: [], success: 'Account updated successfully!' });
  } catch (error) {
    console.error('Error updating account:', error);
    try {
      const user = await User.findById(req.user._id);
      res.render('customer/account', { title: 'My Account', user, errors: [{ msg: 'An error occurred while updating your account' }], success: null });
    } catch (err) {
      res.status(500).json({ error: 'Error updating account' });
    }
  }
};


