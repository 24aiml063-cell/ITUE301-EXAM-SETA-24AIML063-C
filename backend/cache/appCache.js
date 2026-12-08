import NodeCache from 'node-cache';

// Shared cache instance with a default 60-second TTL.
// stdTTL  — expiry in seconds for every key unless overridden.
// checkperiod — how often (seconds) expired keys are deleted internally.
const appCache = new NodeCache({ stdTTL: 60, checkperiod: 15, useClones: false });

export default appCache;
