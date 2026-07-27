require('dotenv').config();

const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const passport = require('passport');
const methodOverride = require('method-override');
const path = require('path');
const connectDB = require('./config/database');
require('./config/passport')(passport);

// Import routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');
const ownerRoutes = require('./routes/owner');
const accountRoutes = require('./routes/account');
const paymentRoutes = require('./routes/payments');
const driverRoutes = require('./routes/driver');

const app = express();

// Connect to database
connectDB();

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(methodOverride('_method'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

console.log('MONGODB_URI:', process.env.MONGODB_URI);
console.log('SESSION_SECRET:', !!process.env.SESSION_SECRET);


app.set('trust proxy', 1);
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI,
    touchAfter: 24 * 3600 // lazy session update
  }),
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 * 7, // 1 week
    httpOnly: true,
    secure: 'auto',
    sameSite: 'lax'
  }
}));

app.use(passport.initialize());
app.use(passport.session());

app.use((req, res, next) => {
  res.locals.currentUser = req.user || null;
  res.locals.isAuthenticated = req.isAuthenticated();
  next();
});

app.use('/auth', authRoutes);
app.use('/account', accountRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/owner', ownerRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/driver', driverRoutes);

app.get('/cart', (req, res) => {
  res.render('customer/cart', { title: 'Shopping Cart' });
});

app.get('/orders', (req, res) => {
  res.render('customer/orders', { title: 'My Orders' });
});

app.get('/', (req, res) => {
  res.render('customer/home', { title: 'Home' });
});

app.post('/setup', async (req, res) => {
  try {
    const User = require('./models/User');
    const ownerExists = await User.findOne({ role: 'owner' });
    
    if (ownerExists) {
      return res.status(400).json({ error: 'Owner already exists. Setup route disabled.' });
    }

    const { username, password, email } = req.body;
    const owner = new User({
      username,
      password,
      email,
      role: 'owner',
      shippingAddress: { street: 'N/A', city: 'N/A', state: 'N/A', zipCode: 'N/A' }
    });

    await owner.save();
    res.json({ message: 'Owner account created successfully', username });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Something went wrong!'
  });
});

app.use((req, res) => {
  res.status(404).json({ 
    error: 'Page not found',
    message: 'The requested page does not exist'
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});