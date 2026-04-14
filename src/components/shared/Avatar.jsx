import { avatarColor, inits } from '../../utils/colors.js'

const SIZES = {
  sm: 'w-7 h-7 text-xs',
  md: 'w-9 h-9 text-sm',
  lg: 'w-11 h-11 text-base',
}

export default function Avatar({ name, idx, size = 'md' }) {
  return (
    <div className={`${SIZES[size]} ${avatarColor(idx)} rounded-full flex items-center justify-center font-semibold text-white flex-shrink-0`}>
      {inits(name)}
    </div>
  )
}
