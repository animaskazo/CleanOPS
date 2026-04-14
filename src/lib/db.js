// src/lib/db.js — capa de acceso a datos contra Supabase
import { supabase } from './supabase.js'

function check({ data, error }, ctx) {
  if (error) throw new Error(`[db:${ctx}] ${error.message}`)
  return data
}

function relTime(iso) {
  if (!iso) return null
  const m = Math.floor((Date.now() - new Date(iso)) / 60000)
  if (m < 1)  return 'hace unos segundos'
  if (m < 60) return `hace ${m} min`
  return `hace ${Math.floor(m / 60)}h`
}

// ── Converters DB → App ───────────────────────────────────────
export function rowToProp(r) {
  return {
    id:       r.id,
    name:     r.name,
    ical1:    r.ical_url_1 || '',
    ical2:    r.ical_url_2 || '',
    ical3:    r.ical_url_3 || '',
    synced:   r.synced || false,
    lastSync: relTime(r.last_sync),
  }
}

export function rowToCleaner(r) {
  return {
    id:     r.id,
    name:   r.name,
    phone:  r.phone  || '',
    email:  r.email  || '',
    zone:   r.zone   || '',
    active: r.active ?? true,
    days:   r.days   || [1,2,3,4,5],
    notes:  r.notes  || '',
  }
}

export function rowToOp(r) {
  return {
    id:          r.id,
    propId:      r.prop_id,
    cleanerId:   r.cleaner_id || null,
    cleaner:     r.cleaners?.name || null,  // joined
    uid:         r.uid         || null,
    date:        r.date,                    // "2026-03-21"
    checkout:    (r.checkout || '11:00').slice(0, 5),
    checkIn:     r.check_in   || null,
    status:      r.status,
    scheduleDay: r.schedule_day || 'today',
    source:      r.source       || 'manual',
    guestPhone:  r.guest_phone  || null,
    bookingUrl:  r.booking_url  || null,
  }
}

// ── Properties ────────────────────────────────────────────────
export const dbProps = {
  async getAll() {
    return check(
      await supabase.from('properties').select('*').order('created_at'),
      'props.getAll'
    ).map(rowToProp)
  },
  async create(p) {
    return rowToProp(check(
      await supabase.from('properties').insert({
        name: p.name,
        ical_url_1: p.ical1 || null,
        ical_url_2: p.ical2 || null,
        ical_url_3: p.ical3 || null,
        synced: false,
      }).select().single(),
      'props.create'
    ))
  },
  async update(id, p) {
    const payload = {}
    if (p.name  != null) payload.name       = p.name
    if (p.ical1 != null) payload.ical_url_1 = p.ical1 || null
    if (p.ical2 != null) payload.ical_url_2 = p.ical2 || null
    if (p.ical3 != null) payload.ical_url_3 = p.ical3 || null
    if ('ical1' in p || 'ical2' in p || 'ical3' in p)
      payload.synced = !!(p.ical1 || p.ical2 || p.ical3)
    return rowToProp(check(
      await supabase.from('properties').update(payload).eq('id', id).select().single(),
      'props.update'
    ))
  },
  async delete(id) {
    check(await supabase.from('properties').delete().eq('id', id), 'props.delete')
  },
  async markSynced(id) {
    check(
      await supabase.from('properties')
        .update({ synced: true, last_sync: new Date().toISOString() })
        .eq('id', id),
      'props.markSynced'
    )
  },
}

// ── Cleaners ──────────────────────────────────────────────────
export const dbCleaners = {
  async getAll() {
    return check(
      await supabase.from('cleaners').select('*').order('created_at'),
      'cleaners.getAll'
    ).map(rowToCleaner)
  },
  async create(c) {
    return rowToCleaner(check(
      await supabase.from('cleaners').insert({
        name: c.name, phone: c.phone||null, email: c.email||null,
        zone: c.zone||null, active: c.active??true,
        days: c.days||[1,2,3,4,5], notes: c.notes||null,
      }).select().single(),
      'cleaners.create'
    ))
  },
  async update(id, c) {
    const p = {}
    if (c.name   != null) p.name   = c.name
    if (c.phone  != null) p.phone  = c.phone  || null
    if (c.email  != null) p.email  = c.email  || null
    if (c.zone   != null) p.zone   = c.zone   || null
    if (c.active != null) p.active = c.active
    if (c.days   != null) p.days   = c.days
    if (c.notes  != null) p.notes  = c.notes  || null
    return rowToCleaner(check(
      await supabase.from('cleaners').update(p).eq('id', id).select().single(),
      'cleaners.update'
    ))
  },
  async delete(id) {
    check(await supabase.from('cleaners').delete().eq('id', id), 'cleaners.delete')
  },
}

// ── Operations ────────────────────────────────────────────────
export const dbOps = {
  async getAll() {
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - 30)
    const cutoffStr = cutoff.toISOString().slice(0, 10) // "YYYY-MM-DD"
    return check(
      await supabase.from('operations')
        .select('*, cleaners(name)')
        .gte('date', cutoffStr)
        .order('date', { ascending: false }),
      'ops.getAll'
    ).map(rowToOp)
  },

  async update(id, patch) {
    // Resolver cleaner_id a partir de nombre si viene así
    const p = {}
    if (patch.status      != null) p.status       = patch.status
    if (patch.scheduleDay != null) p.schedule_day = patch.scheduleDay
    if (patch.cleanerId   != null) p.cleaner_id   = patch.cleanerId || null
    return rowToOp(check(
      await supabase.from('operations')
        .update(p).eq('id', id)
        .select('*, cleaners(name)').single(),
      'ops.update'
    ))
  },

  // Inserta múltiples ops (desde iCal), ignora duplicados por uid
  async upsert(ops) {
    if (!ops.length) return []
    const rows = ops.map(o => ({
      prop_id:      o.propId,
      uid:          o.uid        || null,
      date:         o.date,
      checkout:     o.checkout   ? o.checkout + ':00' : '11:00:00',
      check_in:     o.checkIn    || null,
      status:       'pending',
      schedule_day: 'today',
      source:       'ical',
      guest_phone:  o.guestPhone || null,
      booking_url:  o.bookingUrl || null,
    }))
    return check(
      await supabase.from('operations')
        .upsert(rows, { onConflict: 'uid', ignoreDuplicates: true })
        .select('*, cleaners(name)'),
      'ops.upsert'
    ).map(rowToOp)
  },

  async existingUids(propId) {
    const data = check(
      await supabase.from('operations')
        .select('uid').eq('prop_id', propId).not('uid', 'is', null),
      'ops.existingUids'
    )
    return new Set((data || []).map(r => r.uid))
  },
}
