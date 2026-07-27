require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const existing = await User.findOne({ role: 'owner' });
    if (existing) {
      console.log('Owner already exists:', existing.username);
      process.exit(0);
    }
    const owner = new User({
      username: 'owner',
      email: 'owner@example.com',
      password: 'owner123',
      role: 'owner',
      shippingAddress: { street: 'N/A', city: 'N/A', state: 'N/A', zipCode: 'N/A' }
    });
    await owner.save();
    console.log('Owner created: username=owner, password=owner123');
    process.exit(0);
  } catch (e) {
    console.error('Failed to create owner:', e.message);
    process.exit(1);
  }
})();


