import mongoose from 'mongoose';
import Customer from '../models/Customer.js';

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/swiftparcel';
await mongoose.connect(uri);
const result = await Customer.deleteOne({ email: 'agent@swiftparcel.com' });
console.log(`Deleted ${result.deletedCount} agent document(s). It will be re-seeded on next startup.`);
await mongoose.disconnect();
