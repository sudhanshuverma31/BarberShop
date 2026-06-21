import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from './models/User.model';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/barberpro';

async function checkUser(email: string) {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const user = await User.findOne({ email });
    if (!user) {
      console.error(`❌ User with email "${email}" not found`);
      await mongoose.connection.close();
      return;
    }

    console.log(`\n✅ User Found:`);
    console.log(`   Name: ${user.name}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Is Admin: ${user.role === 'admin' ? 'YES ✓' : 'NO ✗'}`);

    await mongoose.connection.close();
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

const email = process.argv[2];
if (!email) {
  console.log('Usage: npx ts-node src/checkUser.ts <email>');
  console.log('Example: npx ts-node src/checkUser.ts vermasudhanshu8979@gmail.com');
  process.exit(1);
}

checkUser(email);
