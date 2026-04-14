import { useState } from 'react'
import { ChevronLeft, ChevronRight, ChevronDown, Check } from 'lucide-react'
import { BASE_DATE } from '../data/seed.js'
import { addD, dKey, MONTHS_SH, DAYS_SH } from '../utils/date.js'
import { avatarColor } from '../utils/colors.js'
import Badge from './shared/Badge.jsx'
import StatCard from './shared/StatCard.jsx'
import Avatar from './shared/Avatar.jsx'

export default function OperationsView({ ops, onUpdateOp, properties, cleaners, search = '' }) {
  const [offset,   setOffset]   = useState(0)
  const [filter,   setFilter]   = useState('all')
  const [expanded, setExpanded] = useState(null)
  const [saving,   setSaving]   = useState(null) // id de la op que está guardando
  const [stagedCleaner, setStagedCleaner] = useState(null)
  const [stagedDay, setStagedDay]   = useState(null)
  const [successMsg, setSuccessMsg] = useState('')

  const handleExpand = (op) => {
    if (expanded === op.id) {
      setExpanded(null)
    } else {
      setExpanded(op.id)
      setStagedCleaner(op.cleaner || null)
      setStagedDay(op.scheduleDay || null)
      setSuccessMsg('')
    }
  }

  const handleSave = async (op) => {
    setSaving(op.id)
    try {
      await onUpdateOp(op.id, {
        cleaner: stagedCleaner,
        status: stagedCleaner ? (op.status === 'done' ? 'done' : 'assigned') : 'pending',
        scheduleDay: stagedDay
      })
      setSuccessMsg('¡Asignación guardada!')
      setTimeout(() => setSuccessMsg(''), 3000)
    } finally {
      setSaving(null)
    }
  }

  const target  = addD(BASE_DATE, offset)
  const key     = dKey(target)
  const visible = ops.filter(o => o.date === key)
  const searchLow = search.toLowerCase()
  const filtered = visible
    .filter(o => filter === 'all' ? true : filter === 'tomorrow' ? o.scheduleDay === 'tomorrow' : o.status === filter)
    .filter(o => !searchLow || properties.find(p => p.id === o.propId)?.name.toLowerCase().includes(searchLow) || (o.cleaner||'').toLowerCase().includes(searchLow))

  const counts = { pending: 0, assigned: 0, done: 0 }
  visible.forEach(o => counts[o.status]++)

  const lbl = offset === 0 ? 'Hoy' : offset === 1 ? 'Mañana' : offset === -1 ? 'Ayer' : DAYS_SH[target.getDay()]

  async function upd(id, patch) {
    setSaving(id)
    try { await onUpdateOp(id, patch) } finally { setSaving(null) }
  }

  return (
    <div className="flex-1 overflow-auto">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-lg font-semibold text-slate-800">Operaciones</h1>
            <p className="text-sm text-slate-400 mt-0.5">Gestión diaria de aseos</p>
          </div>
          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl px-1 py-1">
            <button onClick={() => { setOffset(o => o - 1); setExpanded(null) }}
              className="p-2 hover:bg-white rounded-lg text-slate-500 hover:text-slate-800 transition-colors">
              <ChevronLeft size={15} />
            </button>
            <div className="text-center px-3 min-w-[160px]">
              <span className="text-xs text-slate-400">{lbl} </span>
              <span className="text-sm font-medium text-slate-800">{target.getDate()} {MONTHS_SH[target.getMonth()]}</span>
            </div>
            <button onClick={() => { setOffset(o => o + 1); setExpanded(null) }}
              className="p-2 hover:bg-white rounded-lg text-slate-500 hover:text-slate-800 transition-colors">
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 px-6 py-4">
        <StatCard label="Checkouts"   value={visible.length}   color="text-slate-800" />
        <StatCard label="Sin asignar" value={counts.pending}   color="text-amber-600" />
        <StatCard label="Asignados"   value={counts.assigned}  color="text-blue-600" />
        <StatCard label="Completados" value={counts.done}      color="text-emerald-600" />
      </div>

      {/* Filters */}
      <div className="flex gap-2 px-6 mb-4 flex-wrap">
        {[['all','Todos'],['pending','Sin asignar'],['assigned','Asignados'],['done','Completados'],['tomorrow','Aseo mañana']].map(([v, l]) => (
          <button key={v} onClick={() => setFilter(v)}
            className={`px-3 py-1.5 text-xs rounded-full border transition-colors
              ${filter === v ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'}`}>
            {l}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="px-6 pb-8 space-y-2">
        {filtered.length === 0 && (
          <div className="text-center py-20 text-slate-300">
            <svg className="mx-auto mb-3" width={40} height={40} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
              <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/>
            </svg>
            <p className="text-sm text-slate-400">Sin aseos para este filtro</p>
          </div>
        )}
        {filtered.map(op => {
          const prop  = properties.find(p => p.id === op.propId)
          const isExp = expanded === op.id
          const cidx  = cleaners.findIndex(c => c.name === op.cleaner)
          const isSav = saving === op.id

          return (
            <div key={op.id}
              className={`bg-white border rounded-xl overflow-hidden transition-all
                ${isExp ? 'border-blue-200 shadow-sm' : 'border-slate-100 hover:border-slate-200'}`}>
              {/* Row */}
              <div className="flex items-center justify-between px-4 py-3 cursor-pointer"
                onClick={() => handleExpand(op)}>
                <div className="flex items-center gap-3">
                  <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0
                    ${op.status === 'pending' ? 'bg-amber-400' : op.status === 'assigned' ? 'bg-blue-500' : 'bg-emerald-500'}`} />
                  <div>
                    <p className="text-sm font-medium text-slate-800">{prop?.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Checkout <span className="font-medium text-slate-600">{op.checkout}</span>
                      {op.scheduleDay === 'tomorrow' && <span className="ml-2 text-amber-600">· Aseo mañana</span>}
                      {op.source === 'ical' && <span className="ml-2 text-blue-400">· iCal</span>}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 group">
                  {op.cleaner && <Avatar name={op.cleaner} idx={cidx} size="sm" />}
                  <Badge status={op.status} label={op.status === 'assigned' ? op.cleaner : undefined} />
                  {op.status !== 'done' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); upd(op.id, { status: 'done' }) }}
                      disabled={isSav}
                      title="Marcar completado"
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full bg-emerald-50 text-emerald-600 hover:bg-emerald-100 disabled:opacity-40">
                      <Check size={13} />
                    </button>
                  )}
                  {isExp ? <ChevronDown size={14} className="text-slate-400" /> : <ChevronRight size={14} className="text-slate-400" />}
                </div>
              </div>

              {/* Expanded panel */}
              {isExp && (() => {
                const hasChanges = (stagedCleaner !== (op.cleaner || null)) || (stagedDay !== (op.scheduleDay || null))
                return (
                  <div className="border-t border-slate-100 px-4 py-4 bg-slate-50 space-y-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500 mb-2">Asignar persona</p>
                      <div className="flex flex-wrap gap-2">
                        {cleaners.filter(c => c.active).map(c => {
                          const ci  = cleaners.indexOf(c)
                          const sel = stagedCleaner === c.name
                          return (
                            <button key={c.id} disabled={isSav}
                              onClick={() => setStagedCleaner(sel ? null : c.name)}
                              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border transition-colors disabled:opacity-50
                                ${sel ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'}`}>
                              <span className={`w-2 h-2 rounded-full ${avatarColor(ci)}`} />
                              {c.name.split(' ')[0]}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <p className="text-xs font-medium text-slate-500">Programar aseo</p>
                      <div className="flex gap-2">
                        {[['today','Hoy'],['tomorrow','Mañana']].map(([v, l]) => (
                          <button key={v} disabled={isSav} onClick={() => setStagedDay(v)}
                            className={`px-3 py-1 text-xs rounded-full border transition-colors disabled:opacity-50
                              ${stagedDay === v ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-500 border-slate-200'}`}>
                            {l}
                          </button>
                        ))}
                      </div>
                    </div>

                    {op.guestPhone && (
                      <p className="text-xs text-slate-400">Huésped: ···· {op.guestPhone}</p>
                    )}

                    {hasChanges && (
                      <div className="pt-2">
                        <button disabled={isSav} onClick={() => handleSave(op)}
                          className="w-full flex items-center justify-center gap-2 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm">
                          <Check size={14} />{isSav ? 'Guardando...' : 'Confirmar cambios'}
                        </button>
                      </div>
                    )}

                    {successMsg && !hasChanges && (
                      <div className="p-2 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-lg text-center border border-emerald-100">
                        {successMsg}
                      </div>
                    )}

                    <div className="flex gap-2">
                      {op.status !== 'done' && !hasChanges ? (
                        <button disabled={isSav} onClick={async () => { await upd(op.id, { status: 'done' }); setExpanded(null) }}
                          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition-colors">
                          <Check size={14} />{isSav ? 'Confirmando...' : 'Marcar completado'}
                        </button>
                      ) : null}
                      {op.status === 'done' && !hasChanges && (
                        <span className="flex items-center gap-2 text-sm text-emerald-700 font-medium h-9">
                          <Check size={14} />Aseo confirmado
                        </span>
                      )}
                      {!hasChanges && (
                        <button onClick={() => setExpanded(null)}
                          className="px-4 py-2 text-sm text-slate-500 hover:bg-slate-200 rounded-lg transition-colors ml-auto">
                          Cerrar
                        </button>
                      )}
                    </div>
                  </div>
                )
              })()}
            </div>
          )
        })}
      </div>
    </div>
  )
}
