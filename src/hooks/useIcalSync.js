// src/hooks/useIcalSync.js — sync iCal → Supabase (via proxy node-ical)
import { useState, useCallback } from 'react'
import { icalEventsToOps } from '../utils/icalParser.js'
import { dbOps } from '../lib/db.js'

const PROXY = '/api/ical'

async function fetchEvents(url) {
  const res = await fetch(`${PROXY}?url=${encodeURIComponent(url)}`)
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `HTTP ${res.status}`)
  }
  const { events, error } = await res.json()
  if (error) throw new Error(error)
  return events || []
}

export function useIcalSync({ properties, upsertOps, syncedProperty }) {
  const [syncing,  setSyncing]  = useState(false)
  const [errors,   setErrors]   = useState({})
  const [lastSync, setLastSync] = useState(null)

  const syncProperty = useCallback(async (prop) => {
    const urls = [prop.ical1, prop.ical2, prop.ical3].filter(Boolean)
    if (!urls.length) return { added: 0, errors: ['Sin URL iCal configurada'], events: [] }

    const errs = []
    const allEvents = []

    for (const url of urls) {
      try {
        const evs = await fetchEvents(url)
        allEvents.push(...evs)
      } catch (e) {
        errs.push(e.message)
      }
    }

    // UIDs ya en DB → evitar duplicados
    const existingUids = await dbOps.existingUids(prop.id)
    const fakeExisting = [...existingUids].map(uid => ({ uid }))
    const newOps = icalEventsToOps(allEvents, prop.id, fakeExisting)

    let added = 0
    if (newOps.length) {
      const inserted = await upsertOps(newOps)
      added = inserted.length
    }

    await syncedProperty(prop.id)
    return { added, errors: errs, events: allEvents }
  }, [upsertOps, syncedProperty])

  const syncAll = useCallback(async () => {
    setSyncing(true)
    setErrors({})
    const newErrors = {}

    // Sincronización en PARALELO
    const syncableProps = properties.filter(p => p.ical1 || p.ical2 || p.ical3)
    const results = await Promise.all(syncableProps.map(async (prop) => {
      const result = await syncProperty(prop)
      return { id: prop.id, ...result }
    }))

    results.forEach(res => {
      if (res.errors.length) newErrors[res.id] = res.errors
    })

    setErrors(newErrors)
    setLastSync(new Date())
    setSyncing(false)
    return newErrors
  }, [properties, syncProperty])

  return { syncAll, syncProperty, syncing, errors, lastSync }
}
