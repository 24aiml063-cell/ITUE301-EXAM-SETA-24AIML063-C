// Reads the saved parcel document + indexes for exam evidence.
import mongoose from 'mongoose';
import Parcel from '../models/Parcel.js';
import Hub from '../models/Hub.js'; // register the referenced model for populate

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/swiftparcel';
await mongoose.connect(uri);

const docs = await Parcel.find({}).sort({ createdAt: -1 }).populate('originHubId', 'name city').lean();
console.log('=== SAVED PARCEL DOCUMENTS ===');
console.log(JSON.stringify(docs, null, 2));

console.log('=== PARCEL INDEXES ===');
console.log(JSON.stringify(await Parcel.collection.indexes(), null, 2));

await mongoose.disconnect();
