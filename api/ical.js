// api/ical.js
// Vercel Serverless Function (Node.js)
import ical from 'node-ical'

function formatDate(d) {
  if (!d) return ''
  const date = d instanceof Date ? d : new Date(d)
  if (isNaN(date)) return ''
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function parseEvents(data) {
  const events = []
  for (const key of Object.keys(data)) {
    const ev = data[key]
    if (ev.type !== 'VEVENT') continue

    const summary = (ev.summary || '').trim()
    const sumLow  = summary.toLowerCase()
    const dtstart = ev.start
    const dtend   = ev.end

    if (!dtstart || !dtend) continue

    const desc = (ev.description || '')
    const phoneMatch = desc.match(/Phone Number \(Last 4 Digits\)[:\s]+(\d{4})/i)
    const guestPhone = phoneMatch ? phoneMatch[1] : null
    const urlMatch  = desc.match(/https?:\/\/[^\s\\n]+/)
    const bookingUrl = urlMatch ? urlMatch[0] : null

    let type = 'other'
    if (sumLow.includes('reserved') || sumLow.includes('reservado')) type = 'reservation'
    else if (sumLow.includes('blocked')) type = 'blocked'

    events.push({
      uid:          ev.uid || key,
      summary:      summary.replace(/^Airbnb\s*/i, '').replace(/^Reserved/i, 'Reservado'),
      type,
      checkInStr:   formatDate(dtstart),
      checkOutStr:  formatDate(dtend),
      guestPhone,
      bookingUrl,
    })
  }
  return events
}

export default async function handler(req, res) {
  // Manejo de CORS
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  const { url } = req.query
  if (!url) return res.status(400).json({ error: 'Falta parámetro url' })

  const allowed = ['airbnb.', 'booking.', 'vrbo.', 'homeaway.', 'tripadvisor.']
  if (!allowed.some(d => url.includes(d))) {
    return res.status(403).json({ error: `Dominio no permitido: ${url}` })
  }

  try {
    const resIcal = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/calendar, text/plain, */*'
      }
    })

    if (!resIcal.ok) {
      throw new Error(`Error HTTP ${resIcal.status} al obtener calendario`)
    }

    const text = await resIcal.text()
    const data = await ical.async.parseICS(text)
    const events = parseEvents(data)
    
    return res.json({ events })
  } catch (err) {
    console.error('API Sync Error:', err.message)
    return res.status(502).json({ error: err.message })
  }
}
