import bcrypt from 'bcrypt';
import * as User from './models/userModel.js';

// Registration always assigns the customer role, so a seeded agent account is
// the only way to obtain an agent login. In-memory only for Stage 2/3.
const AGENT_EMAIL = process.env.AGENT_EMAIL || 'agent@swiftparcel.com';
const AGENT_PASSWORD = process.env.AGENT_PASSWORD || 'agent123';

export async function seed() {
  const existing = await User.findByEmail(AGENT_EMAIL);
  if (existing) return;

  const passwordHash = await bcrypt.hash(AGENT_PASSWORD, 10);
  await User.create({
    name: 'Hub Agent',
    email: AGENT_EMAIL,
    passwordHash,
    role: 'agent',
  });

  console.log(`Seeded agent account: ${AGENT_EMAIL} / ${AGENT_PASSWORD}`);
}
