// src/utils/icalParser.js
// Convierte eventos parseados por node-ical (vía proxy) en operaciones CleanOps

/**
 * Convierte eventos iCal (recibidos como JSON del proxy) en operaciones del formato CleanOps
 * @param {Array}  events      - eventos parseados por el proxy (node-ical)
 * @param {number} propId      - id de la propiedad
 * @param {Array}  existingOps - ops ya existentes (para deduplicar por UID)
 * @returns {Array} nuevas ops listas para upsert
 */
export function icalEventsToOps(events, propId, existingOps = []) {
  const existingUids = new Set(existingOps.map(o => o.uid).filter(Boolean))

  return events
    .filter(e => e.type === 'reservation' || e.type === 'blocked')
    .filter(e => !existingUids.has(e.uid))
    .map(e => ({
      id:          Date.now() + Math.random(),
      uid:         e.uid,
      propId,
      checkout:    '11:00',
      status:      'pending',
      cleaner:     null,
      scheduleDay: 'today',
      date:        e.checkOutStr,   // fecha del aseo = día del checkout
      source:      'ical',
      icalType:    e.type, // 'reservation' or 'blocked'
      guestPhone:  e.guestPhone,
      bookingUrl:  e.bookingUrl,
      checkIn:     e.checkInStr,
    }))
}
