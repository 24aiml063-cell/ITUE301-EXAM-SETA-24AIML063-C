import * as Parcel from '../models/parcelModel.js';
import * as Hub from '../models/hubModel.js';

// POST /api/v1/parcels — authenticated customer books a parcel.
export async function bookParcel(req, res, next) {
  try {
    const { originHub, destinationCity, weightKg, serviceType } = req.body;

    const hub = await Hub.findByCity(originHub) || await Hub.findById(originHub);
    if (!hub) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: `Unknown origin hub: ${originHub}` },
      });
    }

    const destHub = await Hub.findByCity(destinationCity);
    if (destHub && destHub.city.toLowerCase() === hub.city.toLowerCase()) {
      return res.status(400).json({
        success: false,
        error: { code: 400, message: 'destinationCity cannot be the same as the origin hub city' },
      });
    }

    const parcel = await Parcel.create({
      customerId: req.user.id,
      originHub: hub.name,
      destinationCity,
      weightKg,
      serviceType,
    });

    res.status(201).json({
      success: true,
      data: {
        trackingId: parcel.trackingId,
        charge: parcel.charge,
        serviceType: parcel.serviceType,
        status: parcel.status,
        message: 'Parcel booked. Save the trackingId to follow your shipment.',
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/v1/parcels/my — authenticated customer's parcels.
export async function myParcels(req, res, next) {
  try {
    const parcels = await Parcel.findByCustomer(req.user.id);
    res.status(200).json({ success: true, data: parcels });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/v1/parcels/:id/cancel — owner cancels a BOOKED parcel.
export async function cancelParcel(req, res, next) {
  try {
    const parcel = await Parcel.findByTrackingId(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        error: { code: 404, message: `Parcel ${req.params.id} not found` },
      });
    }

    if (String(parcel.customerId) !== String(req.user.id) && req.user.role !== 'agent') {
      return res.status(403).json({
        success: false,
        error: { code: 403, message: 'You can only cancel your own parcels' },
      });
    }

    if (parcel.status !== 'BOOKED') {
      return res.status(409).json({
        success: false,
        error: {
          code: 409,
          message: `Parcel in status ${parcel.status} can no longer be cancelled (only BOOKED parcels can)`,
        },
      });
    }

    const updated = await Parcel.update(req.params.id, { status: 'CANCELLED' });
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/v1/parcels/:id/status — agent-only status transition.
export async function updateStatus(req, res, next) {
  try {
    const parcel = await Parcel.findByTrackingId(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        error: { code: 404, message: `Parcel ${req.params.id} not found` },
      });
    }

    const updated = await Parcel.update(req.params.id, {
      status: req.body.status,
      updatedAt: new Date().toISOString(),
    });
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}
