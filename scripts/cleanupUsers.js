require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function run() {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      console.error('MONGODB_URI not set in environment.');
      process.exit(1);
    }

    await mongoose.connect(uri);
    console.log('Connected to MongoDB');

    const owners = await User.find({ role: 'owner' }).select('_id username email');
    console.log(`Owners preserved: ${owners.length}`);

    const result = await User.deleteMany({ role: { $ne: 'owner' } });
    console.log(`Deleted users (non-owners): ${result.deletedCount}`);

    const remaining = await User.countDocuments({});
    console.log(`Remaining users total: ${remaining}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Cleanup error:', err);
    process.exit(1);
  }
}

run();


