export default function PageHeader({ title, sub, children }) {
  return (
    <div className="bg-white border-b border-slate-100 px-6 py-4 flex-shrink-0">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-lg font-semibold text-slate-800">{title}</h1>
          {sub && <p className="text-sm text-slate-400 mt-0.5">{sub}</p>}
        </div>
        {children && <div className="flex items-center gap-2">{children}</div>}
      </div>
    </div>
  )
}
