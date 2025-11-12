import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, id, ...rest }, ref) => {
    const inputId = id ?? rest.name

    return (
      <label className="flex w-full flex-col gap-1 text-sm text-slate-300">
        {label && (
          <span className="font-medium text-slate-200">
            {label}
          </span>
        )}
        <input
          id={inputId}
          ref={ref}
          className={cn(
            'w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-60',
            error && 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/40',
            className,
          )}
          {...rest}
        />
        {(error || helperText) && (
          <span className={cn('text-xs', error ? 'text-rose-400' : 'text-slate-400')}>
            {error ?? helperText}
          </span>
        )}
      </label>
    )
  },
)

Input.displayName = 'Input'

