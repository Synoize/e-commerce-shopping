import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Category from './models/Category.js';
import Product from './models/Product.js';
import Order from './models/Order.js';
import connectDB from './config/db.js';

dotenv.config();

// Ensure connection is established
const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce');
    console.log('Database connected for seeding...');

    // Clear current databases
    await Order.deleteMany();
    await Product.deleteMany();
    await Category.deleteMany();
    await User.deleteMany();

    console.log('Data Cleared...');

    // 1. Create Users
    const users = await User.create([
      {
        name: 'Admin User',
        email: 'admin@bebin.com',
        password: 'adminpassword', // Will be hashed by User pre-save hook
        phone: '9876543210',
        role: 'admin',
        addresses: [
          {
            street: '123 Admin Office Boulevard',
            city: 'Bangalore',
            state: 'Karnataka',
            postalCode: '560001',
            country: 'India',
            isDefault: true
          }
        ]
      },
      {
        name: 'John Doe',
        email: 'john@gmail.com',
        password: 'johnpassword',
        phone: '9876543211',
        role: 'user',
        addresses: [
          {
            street: '45 Green Meadows Apartment, Sector 5',
            city: 'Mumbai',
            state: 'Maharashtra',
            postalCode: '400001',
            country: 'India',
            isDefault: true
          }
        ]
      }
    ]);

    const adminUser = users[0];
    const customerUser = users[1];

    console.log('Users Seeded...');

    // 2. Create Categories
    const categories = await Category.create([
      {
        name: 'Premium Audio',
        description: 'Immersive sound quality with noise cancellation headphones and wireless earbuds.',
        image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=600&auto=format&fit=crop'
      },
      {
        name: 'Smart Wearables',
        description: 'Track your fitness, notifications, and health stats with modern smartwatches.',
        image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?q=80&w=600&auto=format&fit=crop'
      },
      {
        name: 'Desk setups',
        description: 'Premium mechanical keyboards, ergonomic mouse products, and desktop accessories.',
        image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?q=80&w=600&auto=format&fit=crop'
      },
      {
        name: 'Smartphones & Tech',
        description: 'Flagship smartphones, chargers, power banks, and essential gadgets.',
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600&auto=format&fit=crop'
      }
    ]);

    console.log('Categories Seeded...');

    // Map categories by name
    const audioCat = categories.find(c => c.name === 'Premium Audio')._id;
    const watchCat = categories.find(c => c.name === 'Smart Wearables')._id;
    const deskCat = categories.find(c => c.name === 'Desk setups')._id;
    const techCat = categories.find(c => c.name === 'Smartphones & Tech')._id;

    // 3. Create Products
    const products = [
      {
        name: 'AcousticMax Pro Headphones',
        description: 'Active Noise Cancelling (ANC) bluetooth wireless headphones featuring 40h battery life, dynamic spatial audio, and memory foam ear cushions.',
        price: 14999.00,
        category: audioCat,
        images: [
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=800&auto=format&fit=crop'
        ],
        stock: 25,
        isBestSeller: true,
        isFeatured: true,
        reviews: [
          {
            name: 'Emily Watson',
            rating: 5,
            comment: 'Absolutely amazing sound quality! The noise cancellation is top notch.',
            user: customerUser._id
          }
        ]
      },
      {
        name: 'VibePod Mini Earbuds',
        description: 'True Wireless Stereo (TWS) earbuds featuring bluetooth 5.3, deep bass, IPX7 water resistance, and smart touch gestures.',
        price: 3499.00,
        category: audioCat,
        images: [
          'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=800&auto=format&fit=crop'
        ],
        stock: 50,
        isBestSeller: false,
        isFeatured: true
      },
      {
        name: 'Chronos Smartwatch X2',
        description: 'Advanced health companion with an AMOLED always-on display, continuous heart rate sensor, blood oxygen tracker, and 14-day battery life.',
        price: 8999.00,
        category: watchCat,
        images: [
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?q=80&w=800&auto=format&fit=crop'
        ],
        stock: 12,
        isBestSeller: true,
        isFeatured: true,
        reviews: [
          {
            name: 'Marcus Aurelius',
            rating: 4,
            comment: 'Very lightweight and has all the fitness stats I need. Highly recommend.',
            user: customerUser._id
          }
        ]
      },
      {
        name: 'KeyCraft Mechanical Keyboard',
        description: '75% layout hot-swappable mechanical keyboard with linear yellow switches, double-shot PBT keycaps, and customizable south-facing RGB backlighting.',
        price: 5999.00,
        category: deskCat,
        images: [
          'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=800&auto=format&fit=crop'
        ],
        stock: 15,
        isBestSeller: true,
        isFeatured: false
      },
      {
        name: 'GlideStream Ergonomic Mouse',
        description: 'Ultra-lightweight wireless gaming mouse with 26000 DPI sensor, customizable side shortcut buttons, and USB-C rapid charge.',
        price: 4299.00,
        category: deskCat,
        images: [
          'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?q=80&w=800&auto=format&fit=crop'
        ],
        stock: 30,
        isBestSeller: false,
        isFeatured: false
      },
      {
        name: 'Nexa 14 Flagship Smartphone',
        description: 'Experience pure speed with the latest octa-core processor, 256GB storage, 12GB RAM, 108MP camera, and stunning 120Hz display.',
        price: 64999.00,
        category: techCat,
        images: [
          'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1598327105666-5b89351aff97?q=80&w=800&auto=format&fit=crop'
        ],
        stock: 8,
        isBestSeller: true,
        isFeatured: true,
        reviews: [
          {
            name: 'Sarah Connor',
            rating: 5,
            comment: 'The camera quality is absolutely mind-blowing. Truly premium feel!',
            user: customerUser._id
          }
        ]
      },
      {
        name: 'PowerGrid 20k Power Bank',
        description: '20,000mAh external battery pack with dual USB-C Power Delivery ports, supporting 45W super fast charging for mobile and laptops.',
        price: 2499.00,
        category: techCat,
        images: [
          'https://images.unsplash.com/photo-1609592424087-208bf5bf0314?q=80&w=800&auto=format&fit=crop'
        ],
        stock: 40,
        isBestSeller: false,
        isFeatured: false
      },
      {
        name: 'LunaGlow Desk Lamp',
        description: 'Ergonomic LED desk lamp with adjustable arm, wireless charging base, 5 brightness levels, and 3 light temperature modes.',
        price: 1999.00,
        category: deskCat,
        images: [
          'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?q=80&w=800&auto=format&fit=crop'
        ],
        stock: 2, // Low stock product for dashboard alerts
        isBestSeller: false,
        isFeatured: true
      }
    ];

    // Bulk save products
    for (const prod of products) {
      const p = new Product(prod);
      await p.save();
    }

    console.log('Products Seeded...');
    console.log('Database Seeding Completed Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding Error:', error.message);
    process.exit(1);
  }
};

seedData();
