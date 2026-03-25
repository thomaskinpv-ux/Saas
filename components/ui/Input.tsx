'use client'

import { forwardRef } from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-text-secondary mb-1.5">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`
            w-full px-4 py-2.5 rounded-lg
            bg-elevated border border-border
            text-text-primary placeholder:text-text-muted
            focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary/50
            transition-colors duration-200
            ${error ? 'border-accent-danger focus:border-accent-danger focus:ring-accent-danger/50' : ''}
            ${className}
          `}
          {...props}
        />
        {error && (
          <p className="mt-1 text-sm text-accent-danger">{error}</p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
export default Input
