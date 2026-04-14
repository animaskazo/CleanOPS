export const AVATAR_COLORS = [
  'bg-violet-500', 'bg-sky-500',    'bg-emerald-500', 'bg-rose-500',
  'bg-amber-500',  'bg-indigo-500', 'bg-pink-500',    'bg-teal-500',
  'bg-orange-500', 'bg-cyan-500',
]

export const avatarColor = i => AVATAR_COLORS[i % AVATAR_COLORS.length]

export const inits = name =>
  name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()

export const STATUS_STYLES = {
  pending:  { pill: 'bg-amber-50 text-amber-700',   dot: 'bg-amber-400',   border: 'border-amber-200',  bg: 'bg-amber-50',   label: 'Sin asignar' },
  assigned: { pill: 'bg-blue-50 text-blue-700',     dot: 'bg-blue-500',    border: 'border-blue-200',   bg: 'bg-blue-50',    label: 'Asignado'    },
  done:     { pill: 'bg-emerald-50 text-emerald-700',dot:'bg-emerald-500', border: 'border-emerald-200',bg: 'bg-emerald-50', label: 'Completado'  },
}
