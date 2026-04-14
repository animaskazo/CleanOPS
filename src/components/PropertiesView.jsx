import { useState, useRef } from 'react'
import { Plus, Upload, RefreshCw, Pencil, Trash2, Link, Download, Loader2, AlertTriangle, CheckCircle2, Wifi } from 'lucide-react'
import { inits } from '../utils/colors.js'
import Modal from './shared/Modal.jsx'
import StatCard from './shared/StatCard.jsx'
import PageHeader from './shared/PageHeader.jsx'
import Badge from './shared/Badge.jsx'

function PropertyDetailModal({ open, onClose, prop, ops }) {
  if (!prop || !open) return null
  const myOps = ops?.filter(o => o.propId === prop.id) || []

  return (
    <Modal open={open} onClose={onClose} title={prop.name}>
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <p className="text-sm font-medium text-slate-700">
            {myOps.length} aseos encontrados
          </p>
        </div>

        <div className="max-h-80 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
          {myOps.map((op, i) => (
            <div key={op.id} className="bg-slate-50 border border-slate-100 rounded-lg p-3 flex flex-col gap-1">
               <div className="flex items-center justify-between gap-2">
                 <span className="text-sm font-bold text-slate-800">{op.date} · Checkout: {op.checkout}</span>
                 <Badge status={op.status} />
               </div>
               
               <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
                 {op.guestPhone && <span>📱 Huésped: {op.guestPhone}</span>}
                 {op.cleaner && <span>🧹 Asignado: {op.cleaner}</span>}
               </div>
            </div>
          ))}
          {myOps.length === 0 && (
            <div className="text-center py-8 text-slate-400 text-xs">No hay eventos para esta propiedad</div>
          )}
        </div>
        
        <div className="flex justify-end pt-2">
           <button onClick={onClose} className="px-5 py-2 text-sm bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors">Cerrar</button>
        </div>
      </div>
    </Modal>
  )
}

function IcalBadge({ ok }) {
  return ok
    ? <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-emerald-50 text-emerald-700"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"/>iCal activo</span>
    : <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-red-50 text-red-600"><span className="w-1.5 h-1.5 rounded-full bg-red-500"/>Sin iCal</span>
}

function IcalInput({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>
      <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
        <Link size={13} className="text-slate-400 flex-shrink-0"/>
        <input type="text" value={value} onChange={e=>onChange(e.target.value)}
          placeholder="https://www.airbnb.com/calendar/ical/..."
          className="flex-1 bg-transparent text-xs font-mono text-slate-700 placeholder-slate-400 outline-none min-w-0"/>
      </div>
    </div>
  )
}

function PropForm({ initial, onSave, onClose }) {
  const [name,setName]=useState(initial?.name||'')
  const [i1,setI1]=useState(initial?.ical1||'')
  const [i2,setI2]=useState(initial?.ical2||'')
  const [i3,setI3]=useState(initial?.ical3||'')
  const [saving,setSaving]=useState(false)
  async function handleSave() {
    if (!name.trim()) return
    setSaving(true)
    try { await onSave({ name:name.trim(), ical1:i1, ical2:i2, ical3:i3 }) }
    finally { setSaving(false) }
  }
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-slate-500 mb-1">Nombre de la propiedad</label>
        <input type="text" value={name} onChange={e=>setName(e.target.value)} placeholder="Ej: Depto Centro 3B"
          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-blue-400 transition-colors"/>
      </div>
      <div className="space-y-3">
        <p className="text-xs font-medium text-slate-500">URLs iCal <span className="font-normal text-slate-400">(hasta 3 plataformas)</span></p>
        <IcalInput label="URL 1 — Airbnb"         value={i1} onChange={setI1}/>
        <IcalInput label="URL 2 — Booking / otra"  value={i2} onChange={setI2}/>
        <IcalInput label="URL 3 — Adicional"       value={i3} onChange={setI3}/>
      </div>
      <p className="text-xs text-slate-400 bg-slate-50 rounded-lg px-3 py-2">
        💡 Airbnb: Calendario → Disponibilidad → Exportar calendario → Copiar enlace
      </p>
      <div className="flex justify-end gap-2 pt-2">
        <button onClick={onClose} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">Cancelar</button>
        <button onClick={handleSave} disabled={!name.trim()||saving}
          className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-40 transition-colors flex items-center gap-2">
          {saving?<Loader2 size={14} className="animate-spin"/>:'✓'} {initial?'Guardar cambios':'Guardar propiedad'}
        </button>
      </div>
    </div>
  )
}

function CsvImportModal({ open, onClose, onImport }) {
  const [drag,setDrag]=useState(false),[prev,setPrev]=useState(null),[err,setErr]=useState(''),[saving,setSaving]=useState(false)
  const ref=useRef()
  const parse=text=>text.trim().split('\n').filter(Boolean).map(l=>{const c=l.split(/[,;|]/).map(x=>x.trim().replace(/^"|"$/g,''));return{name:c[0]||'',ical1:c[1]||'',ical2:c[2]||'',ical3:c[3]||''}}).filter(r=>r.name)
  const load=file=>{if(!file?.name.endsWith('.csv')){setErr('El archivo debe ser .csv');return}const r=new FileReader();r.onload=e=>{const rows=parse(e.target.result);rows.length?setPrev(rows):setErr('Sin filas válidas')};r.readAsText(file)}
  const handleClose=()=>{setPrev(null);setErr('');onClose()}
  async function handleImport() {
    setSaving(true)
    try { await onImport(prev); handleClose() }
    finally { setSaving(false) }
  }
  return (
    <Modal open={open} onClose={handleClose} title="Importar propiedades desde CSV">
      <div className="space-y-4">
        {!prev?(
          <>
            <div onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)}
              onDrop={e=>{e.preventDefault();setDrag(false);load(e.dataTransfer.files[0])}} onClick={()=>ref.current.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${drag?'border-blue-400 bg-blue-50':'border-slate-200 hover:border-blue-300 hover:bg-slate-50'}`}>
              <input ref={ref} type="file" accept=".csv" className="hidden" onChange={e=>load(e.target.files[0])}/>
              <div className="flex justify-center mb-3"><div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center"><Upload size={22} className="text-blue-500"/></div></div>
              <p className="text-sm font-medium text-slate-700">Arrastra tu CSV aquí</p>
              <p className="text-xs text-slate-400 mt-1">o haz clic para seleccionar</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-4 space-y-2">
              <p className="text-xs font-medium text-slate-600">Formato esperado</p>
              <code className="block text-xs font-mono text-slate-500 bg-white rounded-lg px-3 py-2 border border-slate-200">nombre | ical_url_1 | ical_url_2 | ical_url_3</code>
            </div>
            <button onClick={()=>{const csv='Depto Ejemplo 1|https://www.airbnb.com/calendar/ical/111.ics?s=aaa||\nCasa Ejemplo 2|https://www.airbnb.com/calendar/ical/222.ics?s=bbb||';const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='plantilla.csv';a.click()}}
              className="w-full flex items-center justify-center gap-2 py-2 text-xs text-blue-600 border border-blue-100 rounded-lg hover:border-blue-200 transition-colors">
              <Download size={13}/>Descargar plantilla CSV
            </button>
            {err&&<p className="text-xs text-red-500">{err}</p>}
          </>
        ):(
          <>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-700">{prev.length} propiedades</p>
              <button onClick={()=>setPrev(null)} className="text-xs text-slate-400 hover:text-slate-600">Cambiar</button>
            </div>
            <div className="max-h-60 overflow-y-auto space-y-2">
              {prev.map((row,i)=>(
                <div key={i} className="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2">
                  <p className="text-sm font-medium text-slate-700">{row.name}</p>
                  <IcalBadge ok={!!(row.ical1||row.ical2||row.ical3)}/>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={handleClose} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">Cancelar</button>
              <button onClick={handleImport} disabled={saving}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center gap-2">
                {saving?<Loader2 size={14} className="animate-spin"/>:<Upload size={14}/>}
                {saving ? 'Guardando...' : `Importar ${prev.length}`}
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  )
}

function IcalDataModal({ open, onClose, data }) {
  const { prop, events = [], added = 0, errors = [] } = data || {}
  return (
    <Modal open={open} onClose={onClose} title={`Sincronización — ${prop?.name || 'Propiedad'}`}>
      <div className="space-y-4">
        {errors && errors.length > 0 && (
          <div className="bg-red-50 border border-red-100 rounded-lg p-3">
            <p className="text-xs font-medium text-red-700 mb-1">Errores encontrados:</p>
            <ul className="list-disc list-inside text-xs text-red-600 space-y-0.5">
              {errors.map((e, i) => <li key={i}>{String(e)}</li>)}
            </ul>
          </div>
        )}

        <div className="flex items-center justify-between px-1">
          <p className="text-sm font-medium text-slate-700">
            {events?.length || 0} eventos encontrados
          </p>
          {added > 0 && (
            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-bold uppercase tracking-wider">
              +{added} nuevos
            </span>
          )}
        </div>

        <div className="max-h-80 overflow-y-auto space-y-2 pr-1 custom-scrollbar overflow-x-hidden">
          {events?.map((ev, i) => (
            <div key={i} className="bg-slate-50 border border-slate-100 rounded-lg p-3 flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800 truncate">{ev.summary}</span>
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${ev.type==='reservation'?'bg-blue-100 text-blue-700':'bg-slate-200 text-slate-600'}`}>
                  {ev.type === 'reservation' ? 'Reserva' : 'Bloqueo'}
                </span>
              </div>
              <div className="flex items-center gap-4 text-[11px] text-slate-500">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400"/>
                  <span>In: <b>{ev.checkInStr}</b></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"/>
                  <span>Out: <b>{ev.checkOutStr}</b></span>
                </div>
              </div>
              {ev.guestPhone && <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">📱 Phone: {ev.guestPhone}</p>}
            </div>
          ))}
          {(!events || events.length === 0) && (
            <div className="text-center py-8 text-slate-400 text-xs">No se encontraron eventos en el iCal</div>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <button onClick={onClose} className="px-5 py-2 text-sm bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors">Entendido</button>
        </div>
      </div>
    </Modal>
  )
}

export default function PropertiesView({ ops, properties, onAdd, onEdit, onDelete, onSyncAll, onSyncProp, syncing, syncErrors, lastSync, search: globalSearch = '' }) {
  const [showAdd,     setShowAdd]     = useState(false)
  const [showCSV,     setShowCSV]     = useState(false)
  const [editP,       setEditP]       = useState(null)
  const [viewProp,    setViewProp]    = useState(null)
  const [search,      setSearch]      = useState('')
  const [syncingProp, setSyncingProp] = useState(null)
  const [syncResult,  setSyncResult]  = useState(null)
  const [showIcal,    setShowIcal]    = useState(null)

  const term     = globalSearch || search
  const filtered = properties.filter(p=>p.name.toLowerCase().includes(term.toLowerCase()))
  const withIcal    = properties.filter(p=>p.synced).length
  const propsWithIcal = properties.filter(p=>p.ical1||p.ical2||p.ical3).length

  const save     = async data => { await onAdd(data); setShowAdd(false) }
  const saveEdit = async data => { await onEdit(editP.id, data); setEditP(null) }
  const del      = async id  => { if (window.confirm('¿Eliminar esta propiedad?')) await onDelete(id) }

  const importCSV = async rows => {
    for (const row of rows) await onAdd(row)
  }

  const handleSyncProp = async prop => {
    try {
      setSyncingProp(prop.id); setSyncResult(null)
      const result = await onSyncProp(prop)
      setSyncResult({ propId: prop.id, ...result })
      // Mostrar modal con info recibida
      setShowIcal({ prop, ...result })
    } catch (e) {
      console.error('Error syncing property:', e)
      setShowIcal({ prop, errors: [e.message], events: [] })
    } finally {
      setSyncingProp(null)
    }
  }

  return (
    <div className="flex-1 overflow-auto">
      <PageHeader title="Propiedades" sub={`${properties.length} propiedades · ${withIcal} con iCal activo`}>
        <button onClick={()=>setShowCSV(true)} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
          <Upload size={15}/>Importar CSV
        </button>
        {propsWithIcal>0&&(
          <button onClick={onSyncAll} disabled={syncing}
            className="flex items-center gap-2 px-3 py-2 text-sm text-emerald-700 border border-emerald-200 bg-emerald-50 rounded-lg hover:bg-emerald-100 disabled:opacity-50 transition-colors">
            {syncing?<Loader2 size={15} className="animate-spin"/>:<Wifi size={15}/>}
            {syncing?'Sincronizando...':`Sync todas (${propsWithIcal})`}
          </button>
        )}
        <button onClick={()=>setShowAdd(true)} className="flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <Plus size={15}/>Nueva propiedad
        </button>
      </PageHeader>

      <div className="mx-6 mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2">
        <AlertTriangle size={14} className="text-amber-600 flex-shrink-0 mt-0.5"/>
        <div>
          <p className="text-xs font-medium text-amber-800">Para sincronizar iCal necesitas el proxy corriendo</p>
          <code className="text-xs text-amber-700 mt-0.5 block">node server/proxy.js</code>
        </div>
      </div>

      {lastSync&&(
        <div className="mx-6 mt-2 flex items-center gap-1.5 text-xs text-emerald-600">
          <CheckCircle2 size={12}/>Último sync: {lastSync.toLocaleTimeString('es-CL')}
        </div>
      )}

      <div className="px-6 pt-4">
        <input type="text" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar propiedad..."
          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 placeholder-slate-400 outline-none focus:border-blue-300 transition-colors mb-4"/>
        <div className="grid grid-cols-3 gap-3 mb-4">
          <StatCard label="Total"         value={properties.length}            color="text-slate-800"/>
          <StatCard label="Con iCal"       value={withIcal}                     color="text-emerald-600"/>
          <StatCard label="Sin configurar" value={properties.length-withIcal}   color="text-red-500"/>
        </div>
      </div>

      <div className="px-6 pb-8 space-y-2">
        {filtered.map(prop=>{
          const isSync=syncingProp===prop.id
          const result=syncResult?.propId===prop.id?syncResult:null
          const hasErr=syncErrors?.[prop.id]?.length>0
          const eventCount = ops?.filter(o => o.propId === prop.id).length || 0
          const isStale = (prop.ical1||prop.ical2||prop.ical3) && !prop.lastSync
          return (
            <div key={prop.id} onClick={() => setViewProp(prop)} className="bg-white border border-slate-100 rounded-xl px-4 py-3 hover:border-slate-200 transition-all cursor-pointer">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 bg-slate-100 rounded-full flex items-center justify-center text-sm font-semibold text-slate-600 flex-shrink-0">{inits(prop.name)}</div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{prop.name}</p>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <IcalBadge ok={prop.synced}/>
                      <span className="text-[10px] font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">{eventCount} {eventCount === 1 ? 'evento' : 'eventos'}</span>
                      {prop.lastSync&&<span className="text-xs text-slate-400">Sync {prop.lastSync}</span>}
                      {isStale&&!hasErr&&<span className="text-[10px] font-medium text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1"><AlertTriangle size={9}/>Sin sincronizar</span>}
                      {result?.added>0&&<span className="text-xs text-emerald-600 font-medium flex items-center gap-1"><CheckCircle2 size={11}/>+{result.added} checkouts</span>}
                      {result?.added===0&&!result?.errors?.length&&<span className="text-xs text-slate-400">Sin checkouts nuevos</span>}
                      {hasErr&&<span className="text-xs text-red-500 flex items-center gap-1"><AlertTriangle size={11}/>Error de conexión</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {(prop.ical1||prop.ical2||prop.ical3)&&(
                    <button onClick={(e)=>{ e.stopPropagation(); handleSyncProp(prop); }} disabled={isSync||syncing} title="Sincronizar"
                      className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors disabled:opacity-40">
                      {isSync?<Loader2 size={15} className="animate-spin"/>:<RefreshCw size={15}/>}
                    </button>
                  )}
                  <button onClick={(e)=>{ e.stopPropagation(); setEditP(prop); }} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"><Pencil size={15}/></button>
                  <button onClick={(e)=>{ e.stopPropagation(); del(prop.id); }}   className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={15}/></button>
                </div>
              </div>
            </div>
          )
        })}
        {filtered.length===0&&(
          <div className="text-center py-20 text-slate-300">
            <svg className="mx-auto mb-3" width={36} height={36} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
              <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9h1M9 13h1M9 17h1M14 13h1M14 17h1"/>
            </svg>
            <p className="text-sm text-slate-400">No se encontraron propiedades</p>
          </div>
        )}
      </div>

      <Modal open={showAdd} onClose={()=>setShowAdd(false)} title="Nueva propiedad">
        <PropForm onSave={save} onClose={()=>setShowAdd(false)}/>
      </Modal>
      <Modal open={!!editP} onClose={()=>setEditP(null)} title={`Editar — ${editP?.name}`}>
        <PropForm initial={editP} onSave={saveEdit} onClose={()=>setEditP(null)}/>
      </Modal>
      <CsvImportModal open={showCSV} onClose={()=>setShowCSV(false)} onImport={importCSV}/>
      <PropertyDetailModal open={!!viewProp} onClose={()=>setViewProp(null)} prop={viewProp} ops={ops} />
      <IcalDataModal open={!!showIcal} onClose={()=>setShowIcal(null)} data={showIcal}/>
    </div>
  )
}
