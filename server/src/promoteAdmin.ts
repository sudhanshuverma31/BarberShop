import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from './models/User.model';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/barberpro';

async function promoteToAdmin(email: string) {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const user = await User.findOne({ email });
    if (!user) {
      console.error(`❌ User with email "${email}" not found`);
      await mongoose.connection.close();
      return;
    }

    user.role = 'admin';
    await user.save();

    console.log(`✅ Successfully promoted "${user.name}" (${user.email}) to admin`);
    console.log(`   You can now access: http://localhost:5173/admin`);

    await mongoose.connection.close();
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

// Get email from command line argument
const email = process.argv[2];
if (!email) {
  console.log('Usage: npx ts-node src/promoteAdmin.ts <email>');
  console.log('Example: npx ts-node src/promoteAdmin.ts user@example.com');
  process.exit(1);
}

promoteToAdmin(email);
