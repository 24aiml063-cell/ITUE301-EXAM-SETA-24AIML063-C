import mongoose from 'mongoose';
import Parcel from '../models/Parcel.js';
import Hub from '../models/Hub.js';
import Customer from '../models/Customer.js';

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/swiftparcel';
await mongoose.connect(uri);

const parcels = await Parcel.find({})
  .populate('originHubId', 'name city')
  .populate('customerId', 'name email')
  .sort({ createdAt: -1 })
  .lean();

console.log(`Total parcels: ${parcels.length}`);
parcels.forEach((p, i) => {
  console.log(`\n[${i+1}] trackingId: ${p.trackingId}`);
  console.log(`    customer:   ${p.customerId?.email ?? p.customerId}`);
  console.log(`    origin:     ${p.originHubId?.name ?? p.originHubId}`);
  console.log(`    dest:       ${p.destinationCity}`);
  console.log(`    weight:     ${p.weightKg}kg  service: ${p.serviceType}  charge: ₹${p.charge}`);
  console.log(`    status:     ${p.status}`);
  console.log(`    created:    ${p.createdAt}`);
});

await mongoose.disconnect();
