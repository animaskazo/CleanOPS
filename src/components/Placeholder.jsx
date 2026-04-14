export default function Placeholder({ icon: Icon, title, desc }) {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Icon size={28} className="text-slate-400" />
        </div>
        <h2 className="text-base font-semibold text-slate-700">{title}</h2>
        <p className="text-sm text-slate-400 mt-1">{desc}</p>
        <span className="inline-block mt-3 px-3 py-1 bg-amber-50 text-amber-600 text-xs rounded-full border border-amber-200">
          Próximamente
        </span>
      </div>
    </div>
  )
}
