import * as Hub from '../models/hubModel.js';

// GET /api/v1/hubs — public list of hubs.
export async function listHubs(req, res, next) {
  try {
    const hubs = await Hub.findAll();
    res.status(200).json({ success: true, data: hubs });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/v1/hubs/:id — agent-only hub updates (capacity/active).
export async function updateHub(req, res, next) {
  try {
    const { id } = req.params;
    const patch = {};

    if (req.body.capacity !== undefined) {
      const capacity = Number(req.body.capacity);
      if (Number.isNaN(capacity) || capacity < 1 || capacity > 10000) {
        return res.status(400).json({
          success: false,
          error: { code: 400, message: 'capacity must be a number between 1 and 10000' },
        });
      }
      patch.capacity = capacity;
    }

    if (req.body.active !== undefined) {
      patch.active = Boolean(req.body.active);
    }

    if (Object.keys(patch).length === 0) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'Provide at least one of: capacity, active' },
      });
    }

    const hub = await Hub.update(id, patch);
    if (!hub) {
      return res.status(404).json({
        success: false,
        error: { code: 404, message: `Hub ${id} not found` },
      });
    }

    res.status(200).json({ success: true, data: hub });
  } catch (err) {
    next(err);
  }
}
