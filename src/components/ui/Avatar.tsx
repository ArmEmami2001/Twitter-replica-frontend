import { type HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

const colors = [
  'bg-rose-500/10 text-rose-300 border border-rose-500/40',
  'bg-emerald-500/10 text-emerald-300 border border-emerald-500/40',
  'bg-sky-500/10 text-sky-300 border border-sky-500/40',
  'bg-amber-500/10 text-amber-300 border border-amber-500/40',
  'bg-violet-500/10 text-violet-300 border border-violet-500/40',
]

const pickColor = (seed: string) => {
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  name: string
  size?: 'sm' | 'md' | 'lg'
}

const sizeMap: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-16 w-16 text-xl',
}

export const Avatar = ({ name, className, size = 'md', ...rest }: AvatarProps) => {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-full font-semibold uppercase',
        sizeMap[size],
        pickColor(name),
        className,
      )}
      {...rest}
    >
      {initials || 'U'}
    </div>
  )
}

