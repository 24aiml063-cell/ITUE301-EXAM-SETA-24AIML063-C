import { SERVICE_TYPES, PARCEL_STATUSES, NEXT_STATUS } from '../models/Parcel.js';

const CITY_RE = /^[A-Za-z][A-Za-z .'-]{1,49}$/;

// Validates parcel creation payloads. Runs BEFORE any database operation.
export function validateParcel(req, res, next) {
  const errors = [];
  const { originHub, destinationCity, weightKg, serviceType } = req.body || {};

  if (!originHub || typeof originHub !== 'string' || originHub.trim().length < 2) {
    errors.push('originHub is required (min 2 characters)');
  }

  if (!destinationCity || !CITY_RE.test(String(destinationCity).trim())) {
    errors.push('destinationCity is required (letters only, 2-50 characters)');
  }

  const weight = Number(weightKg);
  if (weightKg === undefined || weightKg === null || Number.isNaN(weight) || weight < 0.1 || weight > 30) {
    errors.push('weightKg must be a number between 0.1 and 30');
  }

  if (!serviceType || !SERVICE_TYPES.includes(String(serviceType).toLowerCase())) {
    errors.push(`serviceType must be one of ${SERVICE_TYPES.join(', ')}`);
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: { code: 400, message: 'Parcel validation failed', details: errors },
    });
  }

  req.body.serviceType = String(serviceType).toLowerCase();
  req.body.weightKg = weight;
  next();
}

// Validates the status-transition body for PATCH /api/v1/parcels/:id/status
export function validateStatusUpdate(req, res, next) {
  const { status } = req.body || {};

  if (!status || !PARCEL_STATUSES.includes(String(status).toLowerCase())) {
    return res.status(400).json({
      success: false,
      error: {
        code: 400,
        message: `status must be one of ${PARCEL_STATUSES.join(', ')}`,
      },
    });
  }

  // Early check against the transition table (full check happens with the
  // current status in the controller).
  const requested = String(status).toLowerCase();
  if (!Object.values(NEXT_STATUS).includes(requested)) {
    return res.status(400).json({
      success: false,
      error: {
        code: 400,
        message: `'${requested}' cannot be set directly; allowed transitions: ${Object.entries(NEXT_STATUS)
          .map(([from, to]) => `${from} -> ${to}`)
          .join('; ')}`,
      },
    });
  }

  req.body.status = requested;
  next();
}
