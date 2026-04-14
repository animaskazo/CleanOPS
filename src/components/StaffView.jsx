import { useState } from 'react'
import { Plus, Eye, Pencil, Trash2, MapPin, Loader2 } from 'lucide-react'
import { avatarColor } from '../utils/colors.js'
import Modal from './shared/Modal.jsx'
import Avatar from './shared/Avatar.jsx'
import Badge from './shared/Badge.jsx'
import StatCard from './shared/StatCard.jsx'
import PageHeader from './shared/PageHeader.jsx'

const WEEK_DAYS = [
  {id:0,short:'Do'},{id:1,short:'Lu'},{id:2,short:'Ma'},
  {id:3,short:'Mi'},{id:4,short:'Ju'},{id:5,short:'Vi'},{id:6,short:'Sá'},
]

function DayPicker({ value, onChange }) {
  return (
    <div className="flex gap-1.5">
      {WEEK_DAYS.map(d => (
        <button key={d.id} type="button"
          onClick={() => onChange(value.includes(d.id) ? value.filter(x => x !== d.id) : [...value, d.id])}
          className={`w-8 h-8 rounded-full text-xs font-medium transition-colors
            ${value.includes(d.id) ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
          {d.short}
        </button>
      ))}
    </div>
  )
}

function StaffForm({ initial, onSave, onClose }) {
  const [name,  setName]  = useState(initial?.name  || '')
  const [phone, setPhone] = useState(initial?.phone || '')
  const [email, setEmail] = useState(initial?.email || '')
  const [zone,  setZone]  = useState(initial?.zone  || '')
  const [notes, setNotes] = useState(initial?.notes || '')
  const [days,  setDays]  = useState(initial?.days  || [1,2,3,4,5])
  const [active,setActive]= useState(initial?.active ?? true)
  const [saving,setSaving]= useState(false)

  async function handleSave() {
    if (!name.trim()) return
    setSaving(true)
    try { await onSave({ name: name.trim(), phone, email, zone, notes, days, active }) }
    finally { setSaving(false) }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {[['Nombre completo',name,setName,'Ej: Ana García','text',true],['Teléfono',phone,setPhone,'+56 9 1234 5678','tel',false],['Correo',email,setEmail,'ana@correo.com','email',false],['Zona / Sector',zone,setZone,'Ej: Providencia','text',false]].map(([l,v,s,p,t,full])=>(
          <div key={l} className={full ? 'col-span-2' : ''}>
            <label className="block text-xs font-medium text-slate-500 mb-1">{l}</label>
            <input type={t} value={v} onChange={e=>s(e.target.value)} placeholder={p}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-blue-400 transition-colors"/>
          </div>
        ))}
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-500 mb-2">Días disponibles</label>
        <DayPicker value={days} onChange={setDays}/>
        <p className="text-xs text-slate-400 mt-1.5">{days.length} días seleccionados</p>
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-500 mb-1">Notas</label>
        <textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={2}
          placeholder="Especialidades, restricciones..."
          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 placeholder-slate-400 outline-none focus:border-blue-400 transition-colors resize-none"/>
      </div>
      <div className="flex items-center gap-3">
        <button onClick={()=>setActive(a=>!a)}
          className={`w-10 h-6 rounded-full transition-colors relative flex-shrink-0 ${active?'bg-blue-500':'bg-slate-200'}`}>
          <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${active?'left-[18px]':'left-0.5'}`}/>
        </button>
        <div>
          <p className="text-sm text-slate-700 font-medium">{active?'Activo':'Inactivo'}</p>
          <p className="text-xs text-slate-400">{active?'Disponible para asignaciones':'No aparecerá en asignaciones'}</p>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button onClick={onClose} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">Cancelar</button>
        <button onClick={handleSave} disabled={!name.trim() || saving}
          className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-40 transition-colors flex items-center gap-2">
          {saving ? <Loader2 size={14} className="animate-spin"/> : '✓'}
          {initial ? 'Guardar cambios' : 'Agregar persona'}
        </button>
      </div>
    </div>
  )
}

function CleanerDetailModal({ cleaner, idx, ops, props, open, onClose, onEdit }) {
  if (!cleaner || !open) return null
  const myOps = ops.filter(o => o.cleaner === cleaner.name)
  const done  = myOps.filter(o => o.status === 'done').length
  const total = myOps.length
  return (
    <Modal open={open} onClose={onClose} title={cleaner.name} wide>
      <div className="space-y-5">
        <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
          <Avatar name={cleaner.name} idx={idx} size="lg"/>
          <div className="flex-1 min-w-0">
            <p className="text-base font-semibold text-slate-800">{cleaner.name}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
              {cleaner.phone && <span className="text-xs text-slate-500">{cleaner.phone}</span>}
              {cleaner.email && <span className="text-xs text-slate-500">{cleaner.email}</span>}
              {cleaner.zone  && <span className="text-xs text-slate-500 flex items-center gap-1"><MapPin size={11}/>{cleaner.zone}</span>}
            </div>
          </div>
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium flex-shrink-0 ${cleaner.active?'bg-emerald-50 text-emerald-700':'bg-slate-100 text-slate-500'}`}>
            {cleaner.active?'Activo':'Inactivo'}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Total aseos" value={total} color="text-slate-800"/>
          <StatCard label="Completados" value={done}  color="text-emerald-600"/>
          <StatCard label="Eficiencia"  value={total>0?`${Math.round(done/total*100)}%`:'—'} color="text-blue-600"/>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Disponibilidad semanal</p>
          <div className="flex gap-2">
            {WEEK_DAYS.map(d=>(
              <div key={d.id} className={`flex-1 text-center py-2 rounded-lg text-xs font-medium
                ${cleaner.days.includes(d.id)?`${avatarColor(idx)} text-white`:'bg-slate-100 text-slate-400'}`}>{d.short}</div>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Últimos aseos</p>
          {myOps.length===0
            ? <p className="text-sm text-slate-400 text-center py-4">Sin aseos registrados</p>
            : <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {myOps.slice(0,8).map(op=>{
                  const prop=props.find(p=>p.id===op.propId)
                  return (
                    <div key={op.id} className="flex items-center justify-between py-2 px-3 bg-slate-50 rounded-lg">
                      <div><p className="text-sm text-slate-700 font-medium">{prop?.name}</p><p className="text-xs text-slate-400">{op.date} · {op.checkout}</p></div>
                      <Badge status={op.status}/>
                    </div>
                  )
                })}
              </div>}
        </div>
        {cleaner.notes && (
          <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl">
            <p className="text-xs font-medium text-amber-700 mb-0.5">Notas</p>
            <p className="text-sm text-amber-800">{cleaner.notes}</p>
          </div>
        )}
        <div className="flex justify-end pt-1">
          <button onClick={()=>{onClose();onEdit(cleaner)}}
            className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Pencil size={14}/>Editar datos
          </button>
        </div>
      </div>
    </Modal>
  )
}

export default function StaffView({ cleaners, onAdd, onEdit, onDelete, ops, properties, search: globalSearch = '' }) {
  const [showAdd,  setShowAdd]  = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [viewItem, setViewItem] = useState(null)
  const [search,   setSearch]   = useState('')
  const [filter,   setFilter]   = useState('all')

  const term = globalSearch || search
  const filtered = cleaners.filter(c => {
    const ms = c.name.toLowerCase().includes(term.toLowerCase()) ||
      (c.zone||'').toLowerCase().includes(term.toLowerCase())
    const mf = filter==='all'?true:filter==='active'?c.active:!c.active
    return ms && mf
  })

  const add  = async data => { await onAdd(data);              setShowAdd(false) }
  const edit = async data => { await onEdit(editItem.id, data); setEditItem(null) }
  const del  = async id   => {
    if (window.confirm('¿Eliminar esta persona?')) await onDelete(id)
  }

  const viewIdx = viewItem ? cleaners.indexOf(cleaners.find(c=>c.id===viewItem.id)) : 0

  return (
    <div className="flex-1 overflow-auto">
      <PageHeader title="Personal de aseo"
        sub={`${cleaners.filter(c=>c.active).length} activos · ${cleaners.filter(c=>!c.active).length} inactivos`}>
        <button onClick={()=>setShowAdd(true)}
          className="flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <Plus size={15}/>Agregar persona
        </button>
      </PageHeader>

      <div className="px-6 pt-4">
        <div className="flex gap-2 mb-4">
          <input type="text" value={search} onChange={e=>setSearch(e.target.value)}
            placeholder="Buscar por nombre o zona..."
            className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm placeholder-slate-400 outline-none focus:border-blue-300 transition-colors"/>
          {[['all','Todos'],['active','Activos'],['inactive','Inactivos']].map(([v,l])=>(
            <button key={v} onClick={()=>setFilter(v)}
              className={`px-3 py-2 text-xs rounded-lg border transition-colors
                ${filter===v?'bg-slate-800 text-white border-slate-800':'bg-white text-slate-500 border-slate-200 hover:border-slate-300'}`}>
              {l}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-3 mb-5">
          <StatCard label="Total personal" value={cleaners.length}                       color="text-slate-800"/>
          <StatCard label="Activos"         value={cleaners.filter(c=>c.active).length}  color="text-emerald-600"/>
          <StatCard label="Inactivos"       value={cleaners.filter(c=>!c.active).length} color="text-slate-400"/>
        </div>
      </div>

      <div className="px-6 pb-8 space-y-2">
        {filtered.map(c => {
          const idx   = cleaners.indexOf(c)
          const myOps = ops.filter(o=>o.cleaner===c.name)
          return (
            <div key={c.id} 
              onClick={() => setViewItem(c)}
              className="bg-white border border-slate-100 rounded-xl p-3 flex items-center justify-between hover:border-slate-200 hover:shadow-sm transition-all cursor-pointer group">
              
              <div className="flex items-center gap-4 min-w-0">
                <Avatar name={c.name} idx={idx} size="md"/>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-slate-800 truncate">{c.name}</p>
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${c.active ? 'bg-emerald-500' : 'bg-slate-300'}`} title={c.active ? 'Activo' : 'Inactivo'} />
                  </div>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-slate-500">
                    {c.zone && <span className="flex items-center gap-1"><MapPin size={11}/>{c.zone}</span>}
                    <span className="flex items-center gap-1">Aseos asignados: <b className="text-slate-700 font-semibold">{myOps.length}</b></span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={(e)=>{ e.stopPropagation(); setEditItem(c) }} className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"><Pencil size={15}/></button>
                <button onClick={(e)=>{ e.stopPropagation(); del(c.id) }}      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={15}/></button>
              </div>
            </div>
          )
        })}
        {filtered.length===0 && (
          <div className="col-span-2 text-center py-20 text-slate-400">
            <svg className="mx-auto mb-3" width={36} height={36} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75M9 7a4 4 0 100 8 4 4 0 000-8z"/>
            </svg>
            <p className="text-sm">No se encontró personal</p>
          </div>
        )}
      </div>

      <Modal open={showAdd} onClose={()=>setShowAdd(false)} title="Agregar persona">
        <StaffForm onSave={add} onClose={()=>setShowAdd(false)}/>
      </Modal>
      <Modal open={!!editItem} onClose={()=>setEditItem(null)} title={`Editar — ${editItem?.name}`}>
        <StaffForm initial={editItem} onSave={edit} onClose={()=>setEditItem(null)}/>
      </Modal>
      <CleanerDetailModal cleaner={viewItem} idx={viewIdx} ops={ops} props={properties}
        open={!!viewItem} onClose={()=>setViewItem(null)} onEdit={c=>{setViewItem(null);setEditItem(c)}}/>
    </div>
  )
}
