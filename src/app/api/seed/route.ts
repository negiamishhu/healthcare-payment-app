import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/db/connection';
import User from '../../../lib/db/models/User';
import bcrypt from 'bcrypt';

export async function GET() {
  try {
    await dbConnect();
    
    // Check if demo user already exists
    const existingUser = await User.findOne({ email: 'demo@demo.com' });
    if (existingUser) {
      return NextResponse.json({ message: 'Demo user already exists' });
    }
    
    // Create demo user
    const hashedPassword = await bcrypt.hash('password123', 10);
    const user = await User.create({
      name: 'John Demo',
      email: 'demo@demo.com',
      password: hashedPassword
    });
    
    return NextResponse.json({ 
      message: 'Demo user created successfully',
      user: { id: user._id, email: user.email, name: user.name }
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json({ error: 'Failed to create demo user' }, { status: 500 });
  }
}

export async function POST() {
  return GET();
}
