import { RotateCcw, Database, Bell, Lock } from 'lucide-react'

export default function SettingsView({ onReset }) {
  return (
    <div className="flex-1 overflow-auto">
      <div className="bg-white border-b border-slate-100 px-6 py-4">
        <h1 className="text-lg font-semibold text-slate-800">Ajustes</h1>
        <p className="text-sm text-slate-400 mt-0.5">Configuración general del sistema</p>
      </div>

      <div className="px-6 py-6 max-w-2xl space-y-4">
        {/* App info */}
        <div className="bg-white border border-slate-100 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
              <Database size={16} className="text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">Datos de la aplicación</p>
              <p className="text-xs text-slate-400">Los datos se guardan en tu navegador (localStorage)</p>
            </div>
          </div>
          <button
            onClick={() => { if (window.confirm('¿Restablecer todos los datos de ejemplo? Se perderán los cambios.')) onReset() }}
            className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 border border-red-200 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
            <RotateCcw size={14} />Restablecer datos de ejemplo
          </button>
        </div>

        {/* Coming soon cards */}
        {[
          { icon: Bell,  title: 'Notificaciones', desc: 'Alertas cuando quedan aseos sin asignar cerca del checkout' },
          { icon: Lock,  title: 'Acceso y permisos', desc: 'Control de acceso por roles: administrador y personal de aseo' },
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
        <p className="text-xs text-slate-300 text-center pt-2">CleanOps v1.0.0 · Hecho con React + Tailwind</p>
      </div>
    </div>
  )
}
