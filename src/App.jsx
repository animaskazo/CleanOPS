import { useState, useEffect } from 'react'
import { supabase }     from './lib/supabase.js'
import { useSupabase }   from './hooks/useSupabase.js'
import { useIcalSync }   from './hooks/useIcalSync.js'
import Sidebar           from './components/Sidebar.jsx'
import LoadingScreen     from './components/LoadingScreen.jsx'
import OperationsView    from './components/OperationsView.jsx'
import CalendarView      from './components/CalendarView.jsx'
import PropertiesView    from './components/PropertiesView.jsx'
import StaffView         from './components/StaffView.jsx'
import ReportsView       from './components/ReportsView.jsx'
import SettingsView      from './components/SettingsView.jsx'
import LoginView         from './components/LoginView.jsx'

export default function App() {
  const [session,   setSession]   = useState(null)
  const [module,    setModule]    = useState('ops')
  const [collapsed, setCollapsed] = useState(false)
  const [search,    setSearch]    = useState('')

  // 1. Escuchar sesión de Supabase
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  const {
    properties,
    cleaners,
    ops,
    loading,    error,
    // Actions
    addProperty, editProperty, removeProperty, syncedProperty,
    addCleaner, editCleaner, removeCleaner,
    updateOp, upsertOps,
  } = useSupabase()

  const { syncAll, syncProperty, syncing, errors: syncErrors, lastSync } = useIcalSync({
    properties,
    upsertOps,
    syncedProperty,
  })

  // Auto-sync all iCal feeds once on load (solo si hay sesión)
  useEffect(() => {
    if (session && !loading && properties.some(p => p.ical1 || p.ical2 || p.ical3)) {
      syncAll()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, session])

  async function handleLogout() {
    await supabase.auth.signOut()
    setSession(null)
  }

  // Si no hay sesión, mostrar Login
  if (!session) {
    return <LoginView />
  }

  if (loading || error) return <LoadingScreen error={error} />

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar
        active={module}
        onChange={(m) => { setModule(m); setSearch('') }}
        collapsed={collapsed}
        onToggle={() => setCollapsed(c => !c)}
        search={search}
        onSearch={setSearch}
        syncing={syncing}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        {module === 'ops'      && <OperationsView  ops={ops} onUpdateOp={updateOp} properties={properties} cleaners={cleaners} search={search} />}
        {module === 'calendar' && <CalendarView    ops={ops} onUpdateOp={updateOp} props={properties} cleaners={cleaners} />}
        {module === 'props'    && (
          <PropertiesView
            ops={ops}
            properties={properties}
            onAdd={addProperty}
            onEdit={editProperty}
            onDelete={removeProperty}
            onSyncAll={syncAll}
            onSyncProp={syncProperty}
            syncing={syncing}
            syncErrors={syncErrors}
            lastSync={lastSync}
            search={search}
          />
        )}
        {module === 'cleaners' && <StaffView       cleaners={cleaners} onAdd={addCleaner} onEdit={editCleaner} onDelete={removeCleaner} ops={ops} properties={properties} search={search} />}
        {module === 'reports'  && <ReportsView     ops={ops} cleaners={cleaners} properties={properties} />}
        {module === 'settings' && <SettingsView    onLogout={handleLogout} onReset={() => window.location.reload()} />}
      </div>
    </div>
  )
}
