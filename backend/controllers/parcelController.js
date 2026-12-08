import Parcel, { calculateCharge, generateTrackingId, NEXT_STATUS } from '../models/Parcel.js';
import Hub from '../models/Hub.js';
import Customer from '../models/Customer.js';
import parcelEvents from '../events/parcelEvents.js';

function parcelJSON(p) {
  const o = p.toObject ? p.toObject() : p;
  return {
    ...o,
    id: o._id ?? o.id,
    charge: o.charge,
  };
}

// POST /api/v1/parcels — authenticated customer books a parcel.
export async function bookParcel(req, res, next) {
  try {
    const { originHub, destinationCity, weightKg, serviceType } = req.body;
    // Client-provided charge is deliberately ignored; the server calculates it.

    // 1. Resolve and verify the origin hub (accept id, name or city — case-insensitive).
    const key = String(originHub).trim();
    const hub = await Hub.findOne(
      /^[a-f\d]{24}$/i.test(key)
        ? { _id: key }
        : { $or: [{ name: { $regex: `^${key}$`, $options: 'i' } }, { city: { $regex: `^${key}$`, $options: 'i' } }] }
    );

    if (!hub) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: `Unknown origin hub: ${originHub}` },
      });
    }

    // 2. The hub must be operational.
    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: `Origin hub ${hub.name} is currently not operational` },
      });
    }

    // 3. Server-side charge calculation.
    const charge = calculateCharge(weightKg, serviceType);

    // 4. Unique trackingId (retry on the rare collision).
    let parcel;
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        parcel = await Parcel.create({
          trackingId: generateTrackingId(),
          customerId: req.user.id,
          originHubId: hub._id,
          destinationCity,
          weightKg,
          serviceType,
          charge,
          status: 'booked',
        });
        break;
      } catch (err) {
        if (err.code === 11000 && err.keyPattern?.trackingId) continue; // collision, retry
        throw err;
      }
    }

    // 5. Resolve the customer's email for the async notification.
    const customer = await Customer.findById(req.user.id).lean();
    const customerEmail = customer?.email ?? 'unknown@swiftparcel.com';

    // 6. Emit parcel-booked — the notification listener runs asynchronously
    //    and the HTTP 201 response is sent WITHOUT waiting for it.
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity,
      customerEmail,
    });
    console.log(`[events] emitted parcel-booked for ${parcel.trackingId} (response not blocked)`);

    // 7. Respond immediately — do NOT await the notification.
    res.status(201).json({
      success: true,
      data: {
        trackingId: parcel.trackingId,
        charge: parcel.charge,
        serviceType: parcel.serviceType,
        status: parcel.status,
        originHub: { id: hub._id, name: hub.name, city: hub.city },
        message: 'Parcel booked. Save the trackingId to follow your shipment.',
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/v1/parcels/my — logged-in customer's parcels, newest first,
// with the origin hub populated (name + city).
export async function myParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')
      .lean();

    res.status(200).json({ success: true, data: parcels });
  } catch (err) {
    next(err);
  }
}

// GET /api/v1/parcels/all — agent sees every parcel, newest first.
export async function allParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({})
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')
      .populate('customerId', 'name email')
      .lean();
    res.status(200).json({ success: true, data: parcels });
  } catch (err) {
    next(err);
  }
}
export async function cancelParcel(req, res, next) {
  try {
    const parcel = await findParcel(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        error: { code: 404, message: `Parcel ${req.params.id} not found` },
      });
    }

    if (String(parcel.customerId) !== String(req.user.id) && req.user.role === 'customer') {
      return res.status(403).json({
        success: false,
        error: { code: 403, message: 'You can only cancel your own parcels' },
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        error: {
          code: 400,
          message: `Only booked parcels can be cancelled (current status: ${parcel.status})`,
        },
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    res.status(200).json({ success: true, data: parcelJSON(parcel) });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/v1/parcels/:id/status — agent-only, immediate-next transitions only.
export async function updateStatus(req, res, next) {
  try {
    const parcel = await findParcel(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        error: { code: 404, message: `Parcel ${req.params.id} not found` },
      });
    }

    const current = parcel.status;
    const requested = req.body.status;

    if (current === 'cancelled' || current === 'delivered') {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: `Parcel is already ${current}; no further transitions allowed` },
      });
    }

    const allowed = NEXT_STATUS[current];
    if (requested !== allowed) {
      return res.status(400).json({
        success: false,
        error: {
          code: 400,
          message: `Invalid transition ${current} -> ${requested}. Only '${allowed}' is allowed from '${current}'.`,
        },
      });
    }

    parcel.status = requested;
    await parcel.save();

    res.status(200).json({ success: true, data: parcelJSON(parcel) });
  } catch (err) {
    next(err);
  }
}

async function findParcel(idOrTracking) {
  const key = String(idOrTracking);
  const q = /^[a-f\d]{24}$/i.test(key)
    ? { _id: key }
    : { trackingId: key };
  return Parcel.findOne(q).populate('originHubId', 'name city');
}
