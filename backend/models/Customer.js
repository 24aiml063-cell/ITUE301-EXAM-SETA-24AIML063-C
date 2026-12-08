import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'name is required'], trim: true, minlength: 2 },
    email: {
      type: String,
      required: [true, 'email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'a valid email is required'],
    },
    password: { type: String, required: [true, 'password is required'], minlength: 6, select: false },
    phone: { type: String, trim: true },
    role: {
      type: String,
      enum: ['customer', 'agent', 'admin'],
      default: 'customer',
    },
  },
  { timestamps: true }
);

// Hash the password whenever a new one is stored.
customerSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

customerSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

customerSchema.methods.toSafeJSON = function () {
  const { _id, name, email, phone, role, createdAt, updatedAt } = this;
  return { id: _id, name, email, phone, role, createdAt, updatedAt };
};

const Customer = mongoose.model('Customer', customerSchema);
export default Customer;
