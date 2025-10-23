import dbConnect from '../src/lib/db/connection';
import User from '../src/lib/db/models/User';
import bcrypt from 'bcrypt';

async function seed() {
  try {
    console.log('Connecting to database...');
    await dbConnect();
    console.log('Database connected successfully');
    
    // Check if demo user already exists
    const existingUser = await User.findOne({ email: 'demo@demo.com' });
    if (existingUser) {
      console.log('Demo user already exists');
      console.log('Email: demo@demo.com');
      console.log('Password: password123');
      return;
    }
    
    // Create demo user
    console.log('Creating demo user...');
    const hashedPassword = await bcrypt.hash('password123', 10);
    const user = await User.create({
      name: 'John Demo',
      email: 'demo@demo.com',
      password: hashedPassword
    });
    
    console.log('Demo user created successfully!');
    console.log('Email: demo@demo.com');
    console.log('Password: password123');
    console.log('User ID:', user._id);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
  process.exit(0);
}

seed();
