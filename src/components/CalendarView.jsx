import { useState, useMemo, useEffect } from 'react'
import { ChevronLeft, ChevronRight, AlertTriangle, Check } from 'lucide-react'
import { BASE_DATE } from '../data/seed.js'
import { dKey, addD, swk, som, MONTHS_ES, MONTHS_SH, DAYS_ES, DAYS_SH } from '../utils/date.js'
import { avatarColor, STATUS_STYLES } from '../utils/colors.js'
import Modal from './shared/Modal.jsx'
import Badge from './shared/Badge.jsx'
import Avatar from './shared/Avatar.jsx'
import StatCard from './shared/StatCard.jsx'

// ─── Event pill (used in week + month) ───────────────────────────────────────
function EventPill({ op, propName, onClick, compact }) {
  const s = STATUS_STYLES[op.status]
  return (
    <button onClick={onClick}
      className={`w-full text-left rounded-md border px-1.5 py-0.5 truncate leading-5 hover:opacity-75 transition-opacity text-xs ${s.bg} ${s.border}`}>
      <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1 align-middle ${s.dot}`} />
      <span className="font-medium text-slate-800">{op.checkout}</span>{' '}
      <span className="text-slate-600">{propName}</span>
      {op.cleaner && !compact && <span className="text-slate-400"> · {op.cleaner.split(' ')[0]}</span>}
    </button>
  )
}

// ─── Event detail modal ───────────────────────────────────────────────────────
function EventDetailModal({ op, props, cleaners, onClose, onUpdate }) {
  const [saving, setSaving] = useState(false)
  const [stagedCleaner, setStagedCleaner] = useState(null)
  const [stagedDay, setStagedDay] = useState(null)
  const [successMsg, setSuccessMsg] = useState('')

  useEffect(() => {
    if (op) {
      setStagedCleaner(op.cleaner || null)
      setStagedDay(op.scheduleDay || null)
      setSuccessMsg('')
    }
  }, [op])

  if (!op) return null

  const prop = props.find(p => p.id === op.propId)
  
  const handleSave = async () => {
    setSaving(true)
    try {
      await onUpdate(op.id, {
        cleaner: stagedCleaner,
        status: stagedCleaner ? (op.status === 'done' ? 'done' : 'assigned') : 'pending',
        scheduleDay: stagedDay
      })
      setSuccessMsg('¡Asignación confirmada y guardada!')
      setTimeout(() => setSuccessMsg(''), 3000)
    } finally {
      setSaving(false)
    }
  }

  const hasChanges = stagedCleaner !== (op.cleaner || null) || stagedDay !== (op.scheduleDay || null)

  return (
    <Modal open={!!op} onClose={onClose} title="Detalle del aseo">
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 21l9-9M12.2 6.2a2.5 2.5 0 013.5 3.5l-7 7-4-4 7-6.5zM14 4l6 6" />
            </svg>
          </div>
          <div>
            <p className="font-semibold text-slate-800">{prop?.name}</p>
            <p className="text-sm text-slate-400 mt-0.5">Checkout {op.checkout} · {op.date}</p>
          </div>
        </div>

        <Badge status={op.status} />

        <div>
          <p className="text-xs font-medium text-slate-500 mb-2">Asignar persona</p>
          <div className="flex flex-wrap gap-2">
            {cleaners.filter(c => c.active).map(c => {
              const ci  = cleaners.indexOf(c)
              const sel = stagedCleaner === c.name
              return (
                <button key={c.id} disabled={saving}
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

        <div>
          <p className="text-xs font-medium text-slate-500 mb-2">Programar aseo</p>
          <div className="flex gap-2">
            {[['today','El mismo día'],['tomorrow','Al día siguiente']].map(([v, l]) => (
              <button key={v} disabled={saving} onClick={() => setStagedDay(v)}
                className={`flex-1 px-3 py-1.5 text-xs rounded-lg border transition-colors disabled:opacity-50
                  ${stagedDay === v ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-500 border-slate-200'}`}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {hasChanges && (
          <div className="pt-2">
            <button disabled={saving} onClick={handleSave}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 text-white text-sm rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm">
              <Check size={14} />{saving ? 'Guardando...' : 'Confirmar cambios'}
            </button>
          </div>
        )}

        {successMsg && !hasChanges && (
          <div className="p-3 bg-emerald-50 text-emerald-700 text-sm font-medium rounded-xl text-center border border-emerald-100">
            {successMsg}
          </div>
        )}

        {op.status !== 'done' && !hasChanges && (
          <button disabled={saving} onClick={async () => {
            setSaving(true)
            try { await onUpdate(op.id, { status: 'done' }); onClose() }
            finally { setSaving(false) }
          }}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 text-white text-sm rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition-colors">
            <Check size={14} />{saving ? 'Confirmando...' : 'Marcar como completado'}
          </button>
        )}
      </div>
    </Modal>
  )
}

// ─── Daily view ───────────────────────────────────────────────────────────────
function DailyView({ date, ops, props, cleaners, onUpdate }) {
  const [detail, setDetail] = useState(null)
  const dayOps = ops.filter(o => o.date === dKey(date)).sort((a, b) => a.checkout.localeCompare(b.checkout))

  return (
    <div className="flex-1 overflow-auto px-6 py-4 space-y-2">
      {dayOps.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-300">
          <svg className="mb-3" width={40} height={40} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
            <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/>
          </svg>
          <p className="text-sm text-slate-400">Sin aseos este día</p>
        </div>
      ) : dayOps.map(op => {
        const prop = props.find(p => p.id === op.propId)
        const cidx = cleaners.findIndex(c => c.name === op.cleaner)
        const s    = STATUS_STYLES[op.status]
        return (
          <div key={op.id}
            className={`rounded-xl border p-4 cursor-pointer hover:shadow-sm transition-all ${s.bg} ${s.border}`}
            onClick={() => setDetail(op)}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <div className="text-right w-14 flex-shrink-0">
                  <p className="text-lg font-bold text-slate-800">{op.checkout}</p>
                  <p className="text-xs text-slate-400">checkout</p>
                </div>
                <div className="w-px h-10 bg-slate-200" />
                <div>
                  <p className="text-sm font-semibold text-slate-800">{prop?.name}</p>
                  {op.cleaner ? (
                    <div className="flex items-center gap-1.5 mt-1">
                      <Avatar name={op.cleaner} idx={cidx} size="sm" />
                      <span className="text-xs text-slate-600">{op.cleaner}</span>
                    </div>
                  ) : <span className="text-xs text-amber-600 font-medium mt-0.5 block">Sin asignar</span>}
                </div>
              </div>
              <Badge status={op.status} />
            </div>
          </div>
        )
      })}
      <EventDetailModal op={detail} props={props} cleaners={cleaners} onClose={() => setDetail(null)} onUpdate={onUpdate} />
    </div>
  )
}

// ─── Weekly view ──────────────────────────────────────────────────────────────
function WeeklyView({ date, ops, props, cleaners, onUpdate }) {
  const [detail, setDetail] = useState(null)
  const ws   = swk(date)
  const days = Array.from({ length: 7 }, (_, i) => addD(ws, i))
  const tod  = dKey(BASE_DATE)

  return (
    <div className="flex-1 overflow-auto">
      {/* Header row */}
      <div className="grid grid-cols-7 border-b border-slate-100 sticky top-0 bg-white z-10">
        {days.map(d => {
          const k = dKey(d), isT = k === tod
          const cnt = ops.filter(o => o.date === k).length
          return (
            <div key={k} className={`px-2 py-3 text-center border-r border-slate-100 last:border-r-0 ${isT ? 'bg-blue-50' : ''}`}>
              <p className="text-xs text-slate-400">{DAYS_SH[d.getDay()]}</p>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center mx-auto mt-0.5 text-sm font-semibold
                ${isT ? 'bg-blue-600 text-white' : 'text-slate-800'}`}>{d.getDate()}</div>
              {cnt > 0 && <p className="text-xs text-slate-400 mt-0.5">{cnt}</p>}
            </div>
          )
        })}
      </div>

      {/* Day columns */}
      <div className="grid grid-cols-7" style={{ minHeight: '480px' }}>
        {days.map(d => {
          const k      = dKey(d), isT = k === tod
          const dayOps = ops.filter(o => o.date === k).sort((a, b) => a.checkout.localeCompare(b.checkout))
          const shown  = dayOps.slice(0, 5)
          const extra  = dayOps.length - 5
          return (
            <div key={k} className={`border-r border-slate-100 last:border-r-0 p-1.5 space-y-1 ${isT ? 'bg-blue-50/30' : ''}`}>
              {shown.map(op => {
                const prop = props.find(p => p.id === op.propId)
                return <EventPill key={op.id} op={op} propName={prop?.name || ''} onClick={() => setDetail(op)} />
              })}
              {extra > 0 && <p className="text-xs text-slate-400 pl-1 cursor-default">+{extra} más</p>}
            </div>
          )
        })}
      </div>
      <EventDetailModal op={detail} props={props} cleaners={cleaners} onClose={() => setDetail(null)} onUpdate={onUpdate} />
    </div>
  )
}

// ─── Monthly view ─────────────────────────────────────────────────────────────
function MonthlyView({ date, ops, props, cleaners, onUpdate }) {
  const [detail, setDetail] = useState(null)
  const first = som(date)
  const pad   = first.getDay()
  const dim   = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  const tod   = dKey(BASE_DATE)
  const cells = [
    ...Array(pad).fill(null),
    ...Array.from({ length: dim }, (_, i) => new Date(date.getFullYear(), date.getMonth(), i + 1))
  ]
  while (cells.length % 7 !== 0) cells.push(null)

  return (
    <div className="flex-1 overflow-auto px-3 pb-4 pt-2">
      <div className="grid grid-cols-7 mb-1">
        {DAYS_SH.map(d => <div key={d} className="text-center py-1.5 text-xs font-medium text-slate-400">{d}</div>)}
      </div>
      <div className="grid grid-cols-7 border-t border-l border-slate-100 rounded-xl overflow-hidden">
        {cells.map((d, i) => {
          if (!d) return <div key={`n${i}`} className="border-b border-r border-slate-100 bg-slate-50/40 min-h-24" />
          const k      = dKey(d), isT = k === tod
          const dayOps = ops.filter(o => o.date === k).sort((a, b) => a.checkout.localeCompare(b.checkout))
          const shown  = dayOps.slice(0, 2)
          const extra  = dayOps.length - 2
          return (
            <div key={k} className={`border-b border-r border-slate-100 min-h-24 p-1.5 ${isT ? 'bg-blue-50/50' : ''}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold mb-1
                ${isT ? 'bg-blue-600 text-white' : 'text-slate-600'}`}>{d.getDate()}</div>
              <div className="space-y-0.5">
                {shown.map(op => {
                  const prop = props.find(p => p.id === op.propId)
                  return <EventPill key={op.id} op={op} propName={prop?.name || ''} compact onClick={() => setDetail(op)} />
                })}
                {extra > 0 && <p className="text-xs text-slate-400 pl-0.5">+{extra}</p>}
              </div>
            </div>
          )
        })}
      </div>
      <EventDetailModal op={detail} props={props} cleaners={cleaners} onClose={() => setDetail(null)} onUpdate={onUpdate} />
    </div>
  )
}

// ─── Timeline view ────────────────────────────────────────────────────────────
function TimelineView({ date, ops, props, cleaners, onUpdate }) {
  const [detail, setDetail] = useState(null)
  const days = Array.from({ length: 14 }, (_, i) => addD(date, i))
  const tod  = dKey(BASE_DATE)

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-white">
      {/* Time Header */}
      <div className="flex border-b border-slate-100 sticky top-0 bg-white z-20">
        <div className="w-48 flex-shrink-0 border-r border-slate-100 bg-slate-50/50 flex flex-col justify-center px-4 py-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Propiedad</span>
          <div className="flex flex-col gap-1 mt-2">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-[3px] bg-blue-400 opacity-40 mix-blend-multiply" />
              <span className="text-[10px] font-medium text-slate-500 leading-none">Huésped</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-[3px] bg-slate-400 opacity-30 mix-blend-multiply" />
              <span className="text-[10px] font-medium text-slate-500 leading-none">Bloqueado</span>
            </div>
          </div>
        </div>
        <div className="flex-1 flex overflow-hidden">
          {days.map(d => {
            const k = dKey(d), isT = k === tod
            return (
              <div key={k} className={`flex-1 min-w-[80px] text-center py-2 border-r border-slate-100 last:border-r-0 ${isT ? 'bg-blue-50' : ''}`}>
                <p className="text-[10px] text-slate-400 font-medium uppercase">{DAYS_SH[d.getDay()]}</p>
                <p className={`text-xs font-bold ${isT ? 'text-blue-600' : 'text-slate-700'}`}>{d.getDate()} {MONTHS_SH[d.getMonth()]}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Rows */}
      <div className="flex-1 overflow-y-auto">
        {props.map(p => {
          const propOps = ops.filter(o => o.propId === p.id)
          return (
            <div key={p.id} className="flex border-b border-slate-50 group hover:bg-slate-50/30 transition-colors">
              <div className="w-48 flex-shrink-0 border-r border-slate-100 px-4 py-4 flex flex-col justify-center">
                <p className="text-xs font-semibold text-slate-700 truncate" title={p.name}>{p.name}</p>
                <p className="text-[10px] text-slate-400 mt-0.5 truncate">{p.address || 'Sin dirección'}</p>
              </div>
              <div className="flex-1 flex relative h-16">
                {/* Grid Lines */}
                {days.map(d => (
                  <div key={dKey(d)} className="flex-1 min-w-[80px] border-r border-slate-100 last:border-r-0 h-full" />
                ))}

                {/* Event Bars & Pills */}
                {propOps.map(op => {
                  const checkInDate = op.checkIn ? new Date(op.checkIn + 'T12:00:00') : null
                  const checkOutDate = new Date(op.date + 'T12:00:00')
                  
                  // Calculate positions relative to 'date' (timeline start)
                  const startDiff = checkInDate ? Math.floor((checkInDate - date) / (1000 * 60 * 60 * 24)) : -1
                  const endDiff   = Math.floor((checkOutDate - date) / (1000 * 60 * 60 * 24))
                  
                  // Limit to visible range [0, 13]
                  const s = Math.max(0, startDiff)
                  const e = Math.min(13, endDiff)
                  
                  // If check-in exists and is within range (or partially), draw the bar
                  const showBar = checkInDate && endDiff >= 0 && startDiff <= 13 && startDiff < endDiff
                  const isBlocked = op.icalType === 'blocked'

                  return (
                    <div key={op.id}>
                      {showBar && (
                        <div 
                          style={{
                            left: `${(s / 14) * 100}%`,
                            width: `${((e - s) / 14) * 100}%`
                          }}
                          title={isBlocked ? 'Espacio bloqueado (mantenimiento/interno)' : 'Reserva de huésped'}
                          className={`absolute top-3 h-6 rounded-md pointer-events-none opacity-[0.35] z-0 mix-blend-multiply
                            ${isBlocked ? 'bg-slate-400' : 'bg-blue-400'}`}
                        />
                      )}
                      {/* The actual cleaning operation (placed on checkout day) */}
                      {endDiff >= 0 && endDiff <= 13 && (
                        <div 
                          style={{ left: `${(endDiff / 14) * 100}%`, width: `${(1 / 14) * 100}%` }}
                          className="absolute top-0 bottom-0 flex items-center justify-center px-1 z-10"
                        >
                          <EventPill 
                            op={op} 
                            propName={p.name} 
                            compact 
                            onClick={() => setDetail(op)} 
                          />
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
      <EventDetailModal op={detail} props={props} cleaners={cleaners} onClose={() => setDetail(null)} onUpdate={onUpdate} />
    </div>
  )
}

// ─── Main CalendarView ────────────────────────────────────────────────────────
export default function CalendarView({ ops, onUpdateOp, props, cleaners }) {
  const [view,   setView]   = useState('monthly')
  const [date,   setDate]   = useState(BASE_DATE)
  const [filter, setFilter] = useState('all')

  const upd = async (id, patch) => { await onUpdateOp(id, patch) }

  const filteredOps = useMemo(() => {
    if (filter === 'all') return ops
    const name = cleaners.find(c => c.id === Number(filter))?.name
    return name ? ops.filter(o => o.cleaner === name) : ops
  }, [ops, filter, cleaners])

  function nav(dir) {
    const d = new Date(date)
    if (view === 'daily')    d.setDate(d.getDate() + dir)
    if (view === 'weekly')   d.setDate(d.getDate() + dir * 7)
    if (view === 'monthly')  d.setMonth(d.getMonth() + dir)
    if (view === 'timeline') d.setDate(d.getDate() + dir * 14)
    setDate(d)
  }

  function navLabel() {
    if (view === 'daily')   return `${DAYS_ES[date.getDay()]}, ${date.getDate()} ${MONTHS_SH[date.getMonth()]} ${date.getFullYear()}`
    if (view === 'weekly') {
      const ws = swk(date), we = addD(ws, 6)
      return `${ws.getDate()} ${MONTHS_SH[ws.getMonth()]} — ${we.getDate()} ${MONTHS_SH[we.getMonth()]} ${we.getFullYear()}`
    }
    if (view === 'timeline') {
      const start = date, end = addD(date, 13)
      return `${start.getDate()} ${MONTHS_SH[start.getMonth()]} — ${end.getDate()} ${MONTHS_SH[end.getMonth()]} ${end.getFullYear()}`
    }
    return `${MONTHS_ES[date.getMonth()]} ${date.getFullYear()}`
  }

  const pending = ops.filter(o => o.status === 'pending').length

  return (
    <div className="flex-1 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-6 py-4 flex-shrink-0 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-lg font-semibold text-slate-800">Calendario</h1>
            {pending > 0
              ? <p className="text-sm text-amber-600 mt-0.5 flex items-center gap-1"><AlertTriangle size={13} />{pending} aseos sin asignar</p>
              : <p className="text-sm text-emerald-600 mt-0.5">Todos los aseos asignados ✓</p>}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {/* View switcher */}
            <div className="flex bg-slate-100 rounded-lg p-0.5">
              {[['daily','Día'],['weekly','Semana'],['monthly','Mes'],['timeline','Propiedades']].map(([v, l]) => (
                <button key={v} onClick={() => setView(v)}
                  className={`px-3 py-1.5 text-xs rounded-md transition-colors
                    ${view === v ? 'bg-white text-slate-800 shadow-sm font-medium' : 'text-slate-500 hover:text-slate-700'}`}>
                  {l}
                </button>
              ))}
            </div>
            {/* Navigation */}
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-1 py-1">
              <button onClick={() => nav(-1)} className="p-1.5 hover:bg-white rounded-md text-slate-500 hover:text-slate-800 transition-colors"><ChevronLeft size={14} /></button>
              <span className="text-sm text-slate-700 font-medium px-2 min-w-[195px] text-center">{navLabel()}</span>
              <button onClick={() => nav(1)}  className="p-1.5 hover:bg-white rounded-md text-slate-500 hover:text-slate-800 transition-colors"><ChevronRight size={14} /></button>
            </div>
            {/* Today */}
            <button onClick={() => setDate(BASE_DATE)}
              className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">
              Hoy
            </button>
          </div>
        </div>

        {/* Cleaner filter chips */}
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={() => setFilter('all')}
            className={`px-3 py-1 text-xs rounded-full border transition-colors
              ${filter === 'all' ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'}`}>
            Todos
          </button>
          {cleaners.filter(c => c.active).map(c => {
            const idx = cleaners.indexOf(c)
            const sel = filter === String(c.id)
            return (
              <button key={c.id} onClick={() => setFilter(String(c.id))}
                className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded-full border transition-colors
                  ${sel ? `${avatarColor(idx)} text-white border-transparent` : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'}`}>
                <span className={`w-2 h-2 rounded-full ${sel ? 'bg-white/60' : avatarColor(idx)}`} />
                {c.name.split(' ')[0]}
              </button>
            )
          })}
        </div>
      </div>

      {view === 'daily'    && <DailyView    date={date} ops={filteredOps} props={props} cleaners={cleaners} onUpdate={upd} />}
      {view === 'weekly'   && <WeeklyView   date={date} ops={filteredOps} props={props} cleaners={cleaners} onUpdate={upd} />}
      {view === 'monthly'  && <MonthlyView  date={date} ops={filteredOps} props={props} cleaners={cleaners} onUpdate={upd} />}
      {view === 'timeline' && <TimelineView date={date} ops={filteredOps} props={props} cleaners={cleaners} onUpdate={upd} />}
    </div>
  )
}
