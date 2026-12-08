import mongoose from 'mongoose';

const SERVICE_TYPES = ['standard', 'express'];
const PARCEL_STATUSES = ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

// Immediate-next transition table. Anything else is rejected.
export const NEXT_STATUS = {
  'booked': 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

export function calculateCharge(weightKg, serviceType) {
  let charge = 50 + 20 * Number(weightKg);
  if (String(serviceType) === 'express') charge *= 1.5;
  return Math.round(charge);
}

export function generateTrackingId() {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  const stamp = Date.now().toString(36).toUpperCase().slice(-6);
  return `SP${stamp}${rand}`;
}

const parcelSchema = new mongoose.Schema(
  {
    trackingId: { type: String, required: true, unique: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    originHubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true },
    destinationCity: { type: String, required: [true, 'destinationCity is required'], trim: true },
    weightKg: { type: Number, required: true, min: 0.1, max: 30 },
    serviceType: { type: String, required: true, enum: SERVICE_TYPES },
    charge: { type: Number, required: true, min: 0 },
    status: { type: String, required: true, enum: PARCEL_STATUSES, default: 'booked' },
  },
  { timestamps: true }
);

// Compound index for the "my parcels, newest first" query.
parcelSchema.index({ customerId: 1, createdAt: -1 });

export default mongoose.model('Parcel', parcelSchema);
export { SERVICE_TYPES, PARCEL_STATUSES };
