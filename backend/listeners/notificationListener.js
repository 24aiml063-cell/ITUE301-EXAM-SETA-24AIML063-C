import parcelEvents from '../events/parcelEvents.js';

/**
 * Simulates an SMS notification for every 'parcel-booked' event.
 *
 * Runs ASYNCHRONOUSLY — the booking endpoint returns HTTP 201 immediately
 * and does NOT await this listener.  The 2-second delay here demonstrates
 * that the API response always finishes before [NOTIFY] done.
 *
 * Call registerNotificationListener() exactly once at server startup.
 */
export function registerNotificationListener() {
  parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, customerEmail }) => {
    const start = new Date().toISOString();
    console.log(`[NOTIFY] start  ${start}  SMS for ${trackingId} → ${destinationCity} (${customerEmail})`);

    try {
      // Simulate network/SMS-gateway latency (2 seconds).
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const done = new Date().toISOString();
      console.log(`[NOTIFY] done   ${done}  SMS sent for ${trackingId}`);
    } catch (err) {
      console.error(`[NOTIFY] error  ${new Date().toISOString()}  ${err.message}`);
    }
  });

  console.log('[NOTIFY] Notification listener registered');
}
