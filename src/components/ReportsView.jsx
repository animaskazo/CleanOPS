import StatCard from './shared/StatCard.jsx'
import { avatarColor } from '../utils/colors.js'

export default function ReportsView({ ops, cleaners, properties }) {
  const done     = ops.filter(o => o.status === 'done').length
  const assigned = ops.filter(o => o.status === 'assigned').length
  const pending  = ops.filter(o => o.status === 'pending').length
  const total    = ops.length

  // Top cleaners by completed jobs
  const topCleaners = cleaners
    .map(c => ({ ...c, done: ops.filter(o => o.cleaner === c.name && o.status === 'done').length }))
    .sort((a, b) => b.done - a.done)
    .slice(0, 5)

  // Ops per property
  const propStats = properties
    .map(p => ({ ...p, total: ops.filter(o => o.propId === p.id).length }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 6)

  const maxOps = Math.max(...propStats.map(p => p.total), 1)

  return (
    <div className="flex-1 overflow-auto">
      <div className="bg-white border-b border-slate-100 px-6 py-4">
        <h1 className="text-lg font-semibold text-slate-800">Reportes</h1>
        <p className="text-sm text-slate-400 mt-0.5">Resumen de operaciones</p>
      </div>

      <div className="px-6 py-5 space-y-6 max-w-4xl">
        {/* Global stats */}
        <div className="grid grid-cols-4 gap-3">
          <StatCard label="Total aseos"   value={total}    color="text-slate-800" />
          <StatCard label="Completados"   value={done}     color="text-emerald-600" sub={total ? `${Math.round(done/total*100)}%` : ''} />
          <StatCard label="Asignados"     value={assigned} color="text-blue-600" />
          <StatCard label="Sin asignar"   value={pending}  color="text-amber-600" />
        </div>

        {/* Top cleaners */}
        <div className="bg-white border border-slate-100 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">Personal más activo</h2>
          <div className="space-y-3">
            {topCleaners.map((c, i) => {
              const idx   = cleaners.indexOf(c)
              const total = ops.filter(o => o.cleaner === c.name).length
              const pct   = total ? Math.round(c.done / total * 100) : 0
              return (
                <div key={c.id} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-400 w-4">{i + 1}</span>
                  <div className={`w-7 h-7 rounded-full ${avatarColor(idx)} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                    {c.name.split(' ')[0][0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-slate-700 truncate">{c.name}</p>
                      <span className="text-xs text-slate-500 ml-2">{c.done}/{total}</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full ${avatarColor(idx)} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <span className="text-xs font-medium text-slate-500 w-8 text-right">{pct}%</span>
                </div>
              )
            })}
            {topCleaners.length === 0 && <p className="text-sm text-slate-400 text-center py-4">Sin datos aún</p>}
          </div>
        </div>

        {/* Properties activity */}
        <div className="bg-white border border-slate-100 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">Actividad por propiedad</h2>
          <div className="space-y-2.5">
            {propStats.map(p => (
              <div key={p.id} className="flex items-center gap-3">
                <p className="text-sm text-slate-700 w-44 truncate flex-shrink-0">{p.name}</p>
                <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-400 rounded-full transition-all" style={{ width: `${Math.round(p.total / maxOps * 100)}%` }} />
                </div>
                <span className="text-xs text-slate-500 w-6 text-right">{p.total}</span>
              </div>
            ))}
            {propStats.length === 0 && <p className="text-sm text-slate-400 text-center py-4">Sin datos aún</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
