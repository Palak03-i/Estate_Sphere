import 'dotenv/config';

import connectDB from '../config/db.js';
import User from '../models/User.js';

const createAdmin = async () => {
  try {
    await connectDB();

    const adminEmail = 'admin@estatesphere.com';

    // Check if admin already exists
    const existingAdmin = await User.findOne({
      email: adminEmail,
    });

    if (existingAdmin) {
      console.log('Admin user already exists.');
      console.log(`Email: ${existingAdmin.email}`);
      console.log(`Role: ${existingAdmin.role}`);

      process.exit(0);
    }

    // Create Admin user
    const admin = await User.create({
      name: 'EstateSphere Admin',
      email: adminEmail,
      password: 'Admin@12345',
      phone: '',
      role: 'Admin',
      is_verified: true,
    });

    console.log('====================================');
    console.log('Admin account created successfully!');
    console.log('====================================');
    console.log(`Email: ${admin.email}`);
    console.log('Password: Admin@12345');
    console.log(`Role: ${admin.role}`);
    console.log('====================================');

    process.exit(0);
  } catch (error) {
    console.error('Failed to create admin:', error.message);
    process.exit(1);
  }
};

createAdmin();