import express from 'express';
import cors from 'cors';
import { PORT, JWT_SECRET, MONGO_URI } from './config/env.js';
import { connectDB } from './config/db.js';
import { requestLogger } from './middleware/requestLogger.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandlers.js';
import { seed } from './seed.js';
import { registerNotificationListener } from './listeners/notificationListener.js';

import authRoutes from './routes/authRoutes.js';
import hubRoutes from './routes/hubRoutes.js';
import parcelRoutes from './routes/parcelRoutes.js';

// Middleware order (as required):
// 1. requestLogger
// 2. express.json()
// 3. routers
// 4. 404 handler
// 5. global error handler (LAST)
const app = express();
app.use(requestLogger);
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.json({ success: true, data: { status: 'up' } }));

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

await connectDB(MONGO_URI);
await seed();
registerNotificationListener(); // registered exactly once at startup

app.listen(PORT, () => {
  console.log(`SwiftParcel API listening on http://localhost:${PORT}`);
  if (JWT_SECRET === 'dev-secret-do-not-use-in-prod') {
    console.warn('WARNING: using the default JWT secret. Set JWT_SECRET in production.');
  }
});
