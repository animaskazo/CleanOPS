export default function LoadingScreen({ error }) {
  if (error) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center max-w-md px-6">
          <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth={2}>
              <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01"/>
            </svg>
          </div>
          <h2 className="text-base font-semibold text-slate-800 mb-2">Error al conectar con Supabase</h2>
          <p className="text-sm text-red-600 bg-red-50 rounded-lg px-4 py-2 mb-4 font-mono text-left break-all">{error}</p>
          <p className="text-xs text-slate-400">
            Verifica que el archivo <code className="bg-slate-100 px-1 rounded">.env</code> existe
            y tiene las credenciales correctas de Supabase.
          </p>
          <button onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            Reintentar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center">
        <div className="w-10 h-10 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-slate-400">Conectando con la base de datos...</p>
      </div>
    </div>
  )
}
