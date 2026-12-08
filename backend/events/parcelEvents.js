import { EventEmitter } from 'events';

/**
 * SwiftParcel domain event bus.
 *
 * A single shared instance is exported so all parts of the application emit
 * and listen on the same bus without creating multiple emitters.
 *
 * Events emitted:
 *   'parcel-booked'  { trackingId, destinationCity, customerEmail }
 */
class ParcelEventEmitter extends EventEmitter {}

const parcelEvents = new ParcelEventEmitter();

// Surface unhandled listener errors as warnings rather than crashing the
// process.
parcelEvents.on('error', (err) => {
  console.error('[parcelEvents] Unhandled error event:', err);
});

export default parcelEvents;
