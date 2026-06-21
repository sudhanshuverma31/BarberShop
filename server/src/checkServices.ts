import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Service } from './models/Service.model';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/barberpro';

async function checkServices() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const services = await Service.find({ isActive: true });
    
    if (services.length === 0) {
      console.log('\n⚠️  No active services found in database');
      console.log('To add services, run:');
      console.log('   npx ts-node src/seed.ts');
    } else {
      console.log(`\n✅ Found ${services.length} active services:\n`);
      services.forEach((service, i) => {
        console.log(`${i + 1}. ${service.name}`);
        console.log(`Duration: ${service.duration} min | Price: $${service.price}`);
        console.log(` Description: ${service.description}`);
        console.log('');
      });
    }

    await mongoose.connection.close();
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkServices();
