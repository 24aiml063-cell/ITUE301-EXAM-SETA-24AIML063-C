/**
 * Seeds one demo customer + 6 parcels covering every status.
 * Safe to run multiple times — skips if already present.
 */
import mongoose from 'mongoose';
import Customer from '../models/Customer.js';
import Hub from '../models/Hub.js';
import Parcel, { calculateCharge, generateTrackingId } from '../models/Parcel.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/swiftparcel';
await mongoose.connect(MONGO_URI);

// 1. Demo customer
const DEMO_EMAIL    = 'demo@swiftparcel.com';
const DEMO_PASSWORD = 'Demo@1234';

let demo = await Customer.findOne({ email: DEMO_EMAIL });
if (!demo) {
  demo = await Customer.create({ name: 'Demo Customer', email: DEMO_EMAIL, password: DEMO_PASSWORD, role: 'customer' });
  console.log(`Created demo customer: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
} else {
  console.log(`Demo customer already exists: ${DEMO_EMAIL}`);
}

// 2. Mumbai Hub
const hub = await Hub.findOne({ city: { $regex: /^mumbai$/i } });
if (!hub) { console.error('Mumbai Hub not found — run the server first to seed hubs.'); process.exit(1); }

// 3. Demo parcels — one for each status
const DEMOS = [
  { dest: 'Ahmedabad', kg: 1,   svc: 'standard', status: 'booked'           },
  { dest: 'Surat',     kg: 2.5, svc: 'express',  status: 'in-transit'       },
  { dest: 'Jaipur',    kg: 5,   svc: 'standard', status: 'out-for-delivery' },
  { dest: 'Kolkata',   kg: 3,   svc: 'express',  status: 'delivered'        },
  { dest: 'Chennai',   kg: 1.5, svc: 'standard', status: 'cancelled'        },
  { dest: 'Hyderabad', kg: 4,   svc: 'express',  status: 'booked'           },
];

let created = 0;
for (const d of DEMOS) {
  const existing = await Parcel.findOne({ customerId: demo._id, destinationCity: d.dest, status: d.status });
  if (existing) { console.log(`Skip: ${d.dest} (${d.status}) already exists`); continue; }

  await Parcel.create({
    trackingId:    generateTrackingId(),
    customerId:    demo._id,
    originHubId:   hub._id,
    destinationCity: d.dest,
    weightKg:      d.kg,
    serviceType:   d.svc,
    charge:        calculateCharge(d.kg, d.svc),
    status:        d.status,
  });
  console.log(`Created: ${d.dest} (${d.status}) ₹${calculateCharge(d.kg, d.svc)}`);
  created++;
}

console.log(`\nDone. Created ${created} new demo parcels.`);
console.log(`\nDemo login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
await mongoose.disconnect();
