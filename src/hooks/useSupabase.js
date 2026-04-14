// src/hooks/useSupabase.js — estado global sincronizado con Supabase + Realtime
import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase }                from '../lib/supabase.js'
import { dbProps, dbCleaners, dbOps } from '../lib/db.js'

export function useSupabase() {
  const [properties, setProperties] = useState([])
  const [cleaners,   setCleaners]   = useState([])
  const [ops,        setOps]        = useState([])
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState(null)
  const subs = useRef([])

  // ── Carga inicial ─────────────────────────────────────────
  useEffect(() => {
    let dead = false
    ;(async () => {
      try {
        const [p, c, o] = await Promise.all([
          dbProps.getAll(),
          dbCleaners.getAll(),
          dbOps.getAll(),
        ])
        if (dead) return
        setProperties(p); setCleaners(c); setOps(o)
      } catch (e) {
        if (!dead) setError(e.message)
      } finally {
        if (!dead) setLoading(false)
      }
    })()
    return () => { dead = true }
  }, [])

  // ── Realtime ──────────────────────────────────────────────
  useEffect(() => {
    const reload = (table, setter, fetcher) =>
      supabase.channel(`rt-${table}`)
        .on('postgres_changes', { event: '*', schema: 'public', table }, async () => {
          setter(await fetcher())
        })
        .subscribe()

    subs.current = [
      reload('properties', setProperties, dbProps.getAll),
      reload('cleaners',   setCleaners,   dbCleaners.getAll),
      reload('operations', setOps,        dbOps.getAll),
    ]
    return () => subs.current.forEach(s => supabase.removeChannel(s))
  }, [])

  // ── Properties actions ───────────────────────────────────
  const addProperty = useCallback(async (data) => {
    const created = await dbProps.create(data)
    setProperties(p => [...p, created])
    return created
  }, [])

  const editProperty = useCallback(async (id, data) => {
    const updated = await dbProps.update(id, data)
    setProperties(p => p.map(x => x.id === id ? updated : x))
    return updated
  }, [])

  const removeProperty = useCallback(async (id) => {
    await dbProps.delete(id)
    setProperties(p => p.filter(x => x.id !== id))
  }, [])

  const syncedProperty = useCallback(async (id) => {
    await dbProps.markSynced(id)
    setProperties(p => p.map(x =>
      x.id === id ? { ...x, synced: true, lastSync: 'hace unos segundos' } : x
    ))
  }, [])

  // ── Cleaners actions ─────────────────────────────────────
  const addCleaner = useCallback(async (data) => {
    const created = await dbCleaners.create(data)
    setCleaners(p => [...p, created])
    return created
  }, [])

  const editCleaner = useCallback(async (id, data) => {
    const updated = await dbCleaners.update(id, data)
    setCleaners(p => p.map(x => x.id === id ? updated : x))
    return updated
  }, [])

  const removeCleaner = useCallback(async (id) => {
    await dbCleaners.delete(id)
    setCleaners(p => p.filter(x => x.id !== id))
  }, [])

  // ── Operations actions ───────────────────────────────────
  const updateOp = useCallback(async (id, patch, allCleaners) => {
    // Si viene cleaner (nombre), resolver a cleanerId
    let cleanerId = patch.cleanerId
    if (patch.cleaner !== undefined && cleanerId === undefined) {
      const found = (allCleaners || cleaners).find(c => c.name === patch.cleaner)
      cleanerId = found ? found.id : null
    }
    const updated = await dbOps.update(id, { ...patch, cleanerId })
    // Reinyectar nombre del cleaner para UI local
    const cleanerName = (allCleaners || cleaners).find(c => c.id === updated.cleanerId)?.name || null
    const withName = { ...updated, cleaner: cleanerName }
    setOps(p => p.map(o => o.id === id ? withName : o))
    return withName
  }, [cleaners])

  // Inserción masiva desde iCal sync
  const upsertOps = useCallback(async (newOps) => {
    const inserted = await dbOps.upsert(newOps)
    if (inserted.length) {
      setOps(prev => {
        const ids = new Set(prev.map(o => o.id))
        const fresh = inserted.filter(o => !ids.has(o.id))
        return [...prev, ...fresh]
      })
    }
    return inserted
  }, [])

  return {
    properties, cleaners, ops,
    loading, error,
    // Properties
    addProperty, editProperty, removeProperty, syncedProperty,
    // Cleaners
    addCleaner, editCleaner, removeCleaner,
    // Operations
    updateOp, upsertOps,
  }
}
