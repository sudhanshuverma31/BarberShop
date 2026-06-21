import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Service } from './models/Service.model';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/barberpro';

const sampleServices = [
  {
    name: 'Classic Haircut',
    description: 'Traditional haircut with professional styling',
    duration: 30,
    price: 25,
    isActive: true
  },
  {
    name: 'Fade with Line-Up',
    description: 'Modern fade haircut with precise line-up and design',
    duration: 35,
    price: 30,
    isActive: true
  },
  {
    name: 'Beard Trim & Shape',
    description: 'Professional beard trimming and shaping',
    duration: 20,
    price: 15,
    isActive: true
  },
  {
    name: 'Full Grooming Package',
    description: 'Haircut, beard trim, and facial care',
    duration: 60,
    price: 50,
    isActive: true
  },
  {
    name: 'Kids Haircut',
    description: 'Gentle and quick haircut for children',
    duration: 25,
    price: 18,
    isActive: true
  },
  {
    name: 'Design & Pattern Cut',
    description: 'Custom designs and patterns in your hair',
    duration: 45,
    price: 40,
    isActive: true
  }
];

async function seedServices() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing services
    await Service.deleteMany({});
    console.log('Cleared existing services');

    // Insert sample services
    const result = await Service.insertMany(sampleServices);
    console.log(`✅ Successfully added ${result.length} services`);
    
    result.forEach(service => {
      console.log(`  • ${service.name} - $${service.price} (${service.duration} min)`);
    });

    await mongoose.connection.close();
    console.log('Database connection closed');
  } catch (error: any) {
    console.error('❌ Error seeding services:', error.message);
    process.exit(1);
  }
}

seedServices();
