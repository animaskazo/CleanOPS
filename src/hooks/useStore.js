import { useState, useEffect, useCallback } from 'react'
import { INIT_CLEANERS, INIT_PROPS, makeOps } from '../data/seed.js'

const STORAGE_KEYS = {
  cleaners:   'cleanops_cleaners',
  properties: 'cleanops_properties',
  ops:        'cleanops_ops',
}

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch { /* quota exceeded */ }
}

export function useStore() {
  const [cleaners,   setCleanersRaw]   = useState(() => load(STORAGE_KEYS.cleaners,   INIT_CLEANERS))
  const [properties, setPropertiesRaw] = useState(() => load(STORAGE_KEYS.properties, INIT_PROPS))
  const [ops,        setOpsRaw]        = useState(() => load(STORAGE_KEYS.ops,        makeOps()))

  const setCleaners = useCallback(updater => {
    setCleanersRaw(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      save(STORAGE_KEYS.cleaners, next)
      return next
    })
  }, [])

  const setProperties = useCallback(updater => {
    setPropertiesRaw(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      save(STORAGE_KEYS.properties, next)
      return next
    })
  }, [])

  const setOps = useCallback(updater => {
    setOpsRaw(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      save(STORAGE_KEYS.ops, next)
      return next
    })
  }, [])

  const resetAll = useCallback(() => {
    const freshOps = makeOps()
    setCleanersRaw(INIT_CLEANERS)
    setPropertiesRaw(INIT_PROPS)
    setOpsRaw(freshOps)
    save(STORAGE_KEYS.cleaners, INIT_CLEANERS)
    save(STORAGE_KEYS.properties, INIT_PROPS)
    save(STORAGE_KEYS.ops, freshOps)
  }, [])

  return { cleaners, setCleaners, properties, setProperties, ops, setOps, resetAll }
}
