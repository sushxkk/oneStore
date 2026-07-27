require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const sampleProducts = [
  {
    name: 'Wireless Bluetooth Headphones',
    description: 'Premium noise-cancelling wireless headphones with 30-hour battery life. Perfect for music lovers and commuters.',
    price: 2999,
    category: 'Electronics',
    stockQuantity: 50,
    imageURL: 'https://images.unsplash.com/photo-1622473776277-c57c423daf63?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8N3x8Ymx1ZXRvb3RoJTIwaGVhZHBob25lc3xlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&q=60&w=600'
  },
  {
    name: 'Smart Watch Pro',
    description: 'Latest smartwatch with heart rate monitor, GPS tracking, and 24-hour battery life. Water-resistant design.',
    price: 15999,
    category: 'Electronics',
    stockQuantity: 30,
    imageURL: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8N3x8c21hcnR3YXRjaHxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&q=60&w=600'
  },
  {
    name: 'Cotton T-Shirt',
    description: '100% organic cotton t-shirt. Soft, breathable, and comfortable. Available in multiple colors and sizes.',
    price: 599,
    category: 'Clothing',
    stockQuantity: 100,
    imageURL: 'https://media.istockphoto.com/id/1358422711/photo/navy%093d-hq-rendered-t-shirt-with-detailed-and-texture-color.webp?a=1&b=1&s=612x612&w=0&k=20&c=__sz02cstVXoWggJGjxbBIifzDE7xy0CKusTfTxgYdE='
  },
  {
    name: 'Running Shoes',
    description: 'Lightweight running shoes with cushioned sole and breathable mesh upper. Perfect for jogging and gym workouts.',
    price: 3499,
    category: 'Footwear',
    stockQuantity: 40,
    imageURL: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8cnVubmluZyUyMHNob2VzfGVufDB8fDB8fHww&auto=format&fit=crop&q=60&w=600'
  },
  {
    name: 'Backpack',
    description: 'Backpack with multiple compartments. Spacious and durable for daily use and travel.',
    price: 2499,
    category: 'Accessories',
    stockQuantity: 25,
    imageURL: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8YmFja3BhY2t8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&q=60&w=600'
  },
  {
    name: 'Laptop Stand',
    description: 'Ergonomic aluminum laptop stand with adjustable height. Improves posture and reduces neck strain.',
    price: 1299,
    category: 'Electronics',
    stockQuantity: 60,
    imageURL: 'https://images.unsplash.com/photo-1629317480872-45e07211ffd4?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTF8fGxhcHRvcCUyMHN0YW5kfGVufDB8fDB8fHww&auto=format&fit=crop&q=60&w=600'
  },
  {
    name: 'Wireless Mouse',
    description: 'Ergonomic wireless mouse with precision tracking. Long battery life and comfortable grip design.',
    price: 899,
    category: 'Electronics',
    stockQuantity: 75,
    imageURL: 'https://images.unsplash.com/photo-1527814050087-3793815479db?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8d2lyZWxlc3MlMjBtb3VzZXxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&q=60&w=600'
  },
  {
    name: 'Denim Jacket',
    description: 'Classic denim jacket with modern fit. Versatile and timeless piece for any wardrobe.',
    price: 1999,
    category: 'Clothing',
    stockQuantity: 35,
    imageURL: 'https://images.unsplash.com/photo-1537465978529-d23b17165b3b?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8ZGVuaW0lMjBqYWNrZXR8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&q=60&w=600'
  },
  {
    name: 'Sunglasses',
    description: 'UV-protected polarized sunglasses with stylish frame design. Reduces glare and protects eyes.',
    price: 1499,
    category: 'Accessories',
    stockQuantity: 45,
    imageURL: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=880'
  },
  {
    name: 'Yoga Mat',
    description: 'Premium non-slip yoga mat with extra cushioning. Ideal for yoga, pilates, and home workouts.',
    price: 799,
    category: 'Fitness',
    stockQuantity: 55,
    imageURL: 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8eW9nYSUyMG1hdHxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&q=60&w=600'
  },
  {
    name: 'Coffee Maker',
    description: 'Programmable coffee maker with built-in grinder. Makes delicious coffee in minutes.',
    price: 3999,
    category: 'Home & Kitchen',
    stockQuantity: 20,
    imageURL: 'https://images.unsplash.com/photo-1608354580875-30bd4168b351?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=687'
  },
  {
    name: 'Desk Lamp',
    description: 'LED desk lamp with adjustable brightness and color temperature. Eye-friendly lighting for work and study.',
    price: 1199,
    category: 'Home & Kitchen',
    stockQuantity: 40,
    imageURL: 'https://images.unsplash.com/photo-1582356630861-61bb9b41f541?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8N3x8ZGVzayUyMGxhbXB8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&q=60&w=600'
  },
  {
    name: 'Water Bottle',
    description: 'Stainless steel insulated water bottle. Keeps drinks cold for 24 hours or hot for 12 hours.',
    price: 899,
    category: 'Accessories',
    stockQuantity: 65,
    imageURL: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8d2F0ZXIlMjBib3R0bGV8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&q=60&w=600'
  },
  {
    name: 'Bluetooth Speaker',
    description: 'Portable Bluetooth speaker with 360-degree sound. Waterproof and with 12-hour battery life.',
    price: 1999,
    category: 'Electronics',
    stockQuantity: 30,
    imageURL: 'https://images.unsplash.com/photo-1589256469067-ea99122bbdc4?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8Ymx1ZXRvb3RoJTIwc3BlYWtlcnxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&q=60&w=600'
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await Product.deleteMany({});
    console.log('Cleared existing products');

    const insertedProducts = await Product.insertMany(sampleProducts);
    console.log(`Successfully seeded ${insertedProducts.length} products`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();



