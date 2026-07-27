const passport = require('passport');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

exports.validateRegister = [
  body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error('Passwords do not match');
    }
    return true;
  }),
  body('phoneNumber').matches(/^[6-9]\d{9}$/).withMessage('Please enter a valid 10-digit phone number'),
  body('street').notEmpty().withMessage('Street address is required'),
  body('city').notEmpty().withMessage('City is required'),
  body('state').notEmpty().withMessage('State is required'),
  body('zipCode').notEmpty().withMessage('Zip code is required')
];

exports.renderRegister = (req, res) => {
  res.render('auth/register', { title: 'Register', errors: [], formData: {} });
};

exports.register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('auth/register', { title: 'Register', errors: errors.array(), formData: req.body });
  }
  try {
    const { username, email, password, phoneNumber, street, city, state, zipCode, country } = req.body;
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res.render('auth/register', { title: 'Register', errors: [{ msg: 'Username or email already exists' }], formData: req.body });
    }
    const user = new User({
      username,
      email,
      password,
      phoneNumber,
      role: 'customer',
      shippingAddress: { street, city, state, zipCode, country: country || 'India' }
    });
    await user.save();
    req.login(user, (err) => {
      if (err) {
        return res.render('auth/register', { title: 'Register', errors: [{ msg: 'Registration successful but login failed. Please login manually.' }], formData: {} });
      }
      res.redirect('/');
    });
  } catch (error) {
    console.error(error);
    res.render('auth/register', { title: 'Register', errors: [{ msg: 'An error occurred during registration' }], formData: req.body });
  }
};

exports.renderLogin = (req, res) => {
  res.render('auth/login', { title: 'Login', error: null });
};

exports.login = (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) { return next(err); }
    if (!user) {
      return res.render('auth/login', { title: 'Login', error: info.message || 'Login failed' });
    }
    req.logIn(user, (err) => {
      if (err) { return next(err); }
      if (user.role === 'owner' || user.role === 'admin') {
        return res.redirect('/api/admin/dashboard');
      }
      if (user.role === 'driver') {
        return res.redirect('/driver/orders');
      }
      return res.redirect('/');
    });
  })(req, res, next);
};

exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) { return next(err); }
    res.redirect('/auth/login');
  });
};


