import { type HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: 'sm' | 'md' | 'lg'
}

const paddingMap: Record<NonNullable<CardProps['padding']>, string> = {
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
}

export const Card = ({
  className,
  children,
  padding = 'md',
  ...rest
}: CardProps) => (
  <div
    className={cn(
      'rounded-2xl border border-slate-800 bg-slate-900/70 shadow-card backdrop-blur',
      paddingMap[padding],
      className,
    )}
    {...rest}
  >
    {children}
  </div>
)

