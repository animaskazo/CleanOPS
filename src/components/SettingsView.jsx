import { RotateCcw, Database, Bell, Lock, LogOut } from 'lucide-react'

export default function SettingsView({ onReset, onLogout }) {
  return (
    <div className="flex-1 overflow-auto">
      <div className="bg-white border-b border-slate-100 px-6 py-4">
        <h1 className="text-lg font-semibold text-slate-800">Ajustes</h1>
        <p className="text-sm text-slate-400 mt-0.5">Configuración general del sistema</p>
      </div>

      <div className="px-6 py-6 max-w-2xl space-y-4">
        {/* Auth section */}
        <div className="bg-white border border-slate-100 rounded-xl p-5">
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                  <Lock size={16} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Sesión de administrador</p>
                  <p className="text-xs text-slate-400">Has iniciado sesión como administrador</p>
                </div>
              </div>
              <button
                onClick={onLogout}
                className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                <LogOut size={14} /> Cerrar sesión
              </button>
           </div>
        </div>

        {/* App info */}
        <div className="bg-white border border-slate-100 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center">
              <Database size={16} className="text-emerald-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">Datos de la aplicación</p>
              <p className="text-xs text-slate-400">Los datos están sincronizados con Supabase (PostgreSQL)</p>
            </div>
          </div>
          <button
            onClick={() => { if (window.confirm('¿Restablecer datos? Se recargará la aplicación.')) onReset() }}
            className="flex items-center gap-2 px-4 py-2 text-sm text-slate-400 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
            <RotateCcw size={14} /> Recargar sistema
          </button>
        </div>

        {/* Coming soon cards */}
        {[
          { icon: Bell,  title: 'Notificaciones', desc: 'Alertas cuando quedan aseos sin asignar cerca del checkout' },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="bg-white border border-slate-100 rounded-xl p-5 opacity-60">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center">
                <Icon size={16} className="text-slate-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700">{title}</p>
                <p className="text-xs text-slate-400">{desc}</p>
              </div>
              <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 border border-amber-200 flex-shrink-0">Próximamente</span>
            </div>
          </div>
        ))}

        {/* Version */}
        <p className="text-xs text-slate-300 text-center pt-2">CleanOps v1.2.0 · Hecho con React + Supabase</p>
      </div>
    </div>
  )
}
