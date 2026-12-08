import Hub from '../models/Hub.js';
import appCache from '../cache/appCache.js';

const HUBS_CACHE_KEY = 'hubs:all';
const HUBS_TTL_SECONDS = 60;

// GET /api/v1/hubs — public, cached for 60 seconds.
// X-Cache: MISS  -> data served fresh from MongoDB.
// X-Cache: HIT   -> data served from the in-memory cache.
export async function listHubs(req, res, next) {
  try {
    const started = process.hrtime.bigint();

    const cached = appCache.get(HUBS_CACHE_KEY);
    if (cached) {
      const ms = Number(process.hrtime.bigint() - started) / 1e6;
      console.log(`[cache] HIT  hubs:all (${ms.toFixed(2)}ms)`);
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, data: cached });
    }

    const hubs = await Hub.find().lean();
    appCache.set(HUBS_CACHE_KEY, hubs, HUBS_TTL_SECONDS);

    const ms = Number(process.hrtime.bigint() - started) / 1e6;
    console.log(`[cache] MISS hubs:all (${ms.toFixed(2)}ms, from MongoDB)`);
    res.set('X-Cache', 'MISS');
    res.status(200).json({ success: true, data: hubs });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/v1/hubs/:id — agent-only hub updates, invalidates the hub cache.
export async function updateHub(req, res, next) {
  try {
    const patch = {};

    if (req.body.isOperational !== undefined) {
      patch.isOperational = Boolean(req.body.isOperational);
    }
    if (req.body.name !== undefined) {
      if (String(req.body.name).trim().length < 2) {
        return res.status(400).json({
          success: false,
          error: { code: 400, message: 'name must be at least 2 characters' },
        });
      }
      patch.name = String(req.body.name).trim();
    }
    if (req.body.city !== undefined) {
      if (String(req.body.city).trim().length < 2) {
        return res.status(400).json({
          success: false,
          error: { code: 400, message: 'city must be at least 2 characters' },
        });
      }
      patch.city = String(req.body.city).trim();
    }
    if (req.body.pincode !== undefined) {
      if (!/^\d{6}$/.test(String(req.body.pincode))) {
        return res.status(400).json({
          success: false,
          error: { code: 400, message: 'pincode must be exactly 6 digits' },
        });
      }
      patch.pincode = String(req.body.pincode);
    }

    if (Object.keys(patch).length === 0) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'Provide at least one of: name, city, pincode, isOperational' },
      });
    }

    const hub = await Hub.findByIdAndUpdate(req.params.id, patch, {
      new: true,
      runValidators: true,
    }).lean();

    if (!hub) {
      return res.status(404).json({
        success: false,
        error: { code: 404, message: `Hub ${req.params.id} not found` },
      });
    }

    // Invalidate the cached hub list so the next GET /hubs is a MISS.
    appCache.del('hubs:all');
    console.log('[cache] INVALIDATED hubs:all (hub updated)');

    res.status(200).json({ success: true, data: hub });
  } catch (err) {
    next(err); // CastError (bad ObjectId) -> 400
  }
}
