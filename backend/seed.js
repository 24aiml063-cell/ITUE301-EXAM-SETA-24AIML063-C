import Customer from './models/Customer.js';
import Hub from './models/Hub.js';

// Seeds (idempotently) three hubs — one non-operational — and an agent
// account, since self-registration only ever creates customers.

const HUBS = [
  { name: 'Mumbai Hub', city: 'Mumbai', pincode: '400001', isOperational: true },
  { name: 'Delhi Hub', city: 'Delhi', pincode: '110001', isOperational: true },
  { name: 'Bengaluru Hub', city: 'Bengaluru', pincode: '560001', isOperational: false },
];

const AGENT_EMAIL = process.env.AGENT_EMAIL || 'agent@swiftparcel.com';
const AGENT_PASSWORD = process.env.AGENT_PASSWORD || 'agent123';

export async function seed() {
  for (const hub of HUBS) {
    const exists = await Hub.findOne({ name: hub.name });
    if (!exists) {
      await Hub.create(hub);
      console.log(`Seeded hub: ${hub.name} (operational: ${hub.isOperational})`);
    }
  }

  const agent = await Customer.findOne({ email: AGENT_EMAIL });
  if (!agent) {
    await Customer.create({
      name: 'Hub Agent',
      email: AGENT_EMAIL,
      password: AGENT_PASSWORD,
      role: 'agent',
    });
    console.log(`Seeded agent account: ${AGENT_EMAIL} / ${AGENT_PASSWORD}`);
  }
}
