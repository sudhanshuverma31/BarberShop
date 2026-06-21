import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from './models/User.model';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/barberpro';

async function testLogin(email: string) {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const user = await User.findOne({ email });
    if (!user) {
      console.error(`❌ User not found: ${email}`);
      await mongoose.connection.close();
      return;
    }

    console.log('\n✅ User object returned from DB:');
    console.log(JSON.stringify(user, null, 2));
    
    console.log('\n✅ User toJSON (what API returns):');
    console.log(JSON.stringify(user.toJSON(), null, 2));

    await mongoose.connection.close();
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

const email = process.argv[2];
if (!email) {
  console.log('Usage: npx ts-node src/testUser.ts <email>');
  process.exit(1);
}

testLogin(email);
