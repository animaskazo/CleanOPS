import { Home, Calendar, Building2, Users, BarChart3, Settings, ChevronLeft, ChevronRight, Brush, Search, Loader2 } from 'lucide-react'

const NAV = [
  { id: 'ops',      label: 'Operaciones', icon: Home      },
  { id: 'calendar', label: 'Calendario',  icon: Calendar  },
  { id: 'props',    label: 'Propiedades', icon: Building2 },
  { id: 'cleaners', label: 'Personal',    icon: Users     },
  { id: 'reports',  label: 'Reportes',    icon: BarChart3 },
  { id: 'settings', label: 'Ajustes',     icon: Settings  },
]

export default function Sidebar({ active, onChange, collapsed, onToggle, search, onSearch, syncing }) {
  return (
    <div className={`h-screen bg-white border-r border-slate-100 flex flex-col flex-shrink-0 transition-all duration-200 ${collapsed ? 'w-16' : 'w-56'}`}>
      {/* Logo */}
      <div className="flex items-center justify-between px-3 py-4 border-b border-slate-100">
        <div className={`flex items-center gap-2 ${collapsed ? 'mx-auto' : ''}`}>
          <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <Brush size={14} className="text-white" strokeWidth={2.5} />
          </div>
          {!collapsed && <span className="font-semibold text-slate-800 text-sm">CleanOps</span>}
          {!collapsed && syncing && <Loader2 size={12} className="text-blue-400 animate-spin ml-auto" title="Sincronizando iCal..." />}
        </div>
        {!collapsed && (
          <button onClick={onToggle} className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors">
            <ChevronLeft size={15} />
          </button>
        )}
      </div>

      {/* Global Search */}
      {!collapsed && (
        <div className="px-3 pt-3 pb-1">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
            <Search size={13} className="text-slate-400 flex-shrink-0" />
            <input
              type="text"
              value={search}
              onChange={e => onSearch(e.target.value)}
              placeholder="Buscar..."
              className="flex-1 bg-transparent text-xs text-slate-700 placeholder-slate-400 outline-none min-w-0"
            />
          </div>
        </div>
      )}

      {/* Nav items */}
      <nav className="flex-1 px-2 py-3 space-y-0.5">
        {NAV.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onChange(id)}
            title={collapsed ? label : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors
              ${active === id
                ? 'bg-blue-50 text-blue-700 font-medium'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'}`}
          >
            <Icon size={17} className="flex-shrink-0" />
            {!collapsed && <span>{label}</span>}
          </button>
        ))}
      </nav>

      {/* Expand button when collapsed */}
      {collapsed && (
        <div className="px-2 pb-4">
          <button onClick={onToggle} className="w-full flex justify-center p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition-colors">
            <ChevronRight size={15} />
          </button>
        </div>
      )}
    </div>
  )
}
