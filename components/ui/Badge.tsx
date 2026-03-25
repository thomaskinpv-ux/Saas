'use client'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'blue' | 'muted'
  pulse?: boolean
  className?: string
}

const variantStyles = {
  default: 'bg-accent-primary/20 text-accent-primary border-accent-primary/30',
  success: 'bg-accent-success/20 text-accent-success border-accent-success/30',
  warning: 'bg-accent-warning/20 text-accent-warning border-accent-warning/30',
  danger: 'bg-accent-danger/20 text-accent-danger border-accent-danger/30',
  blue: 'bg-accent-blue/20 text-accent-blue border-accent-blue/30',
  muted: 'bg-elevated text-text-muted border-border',
}

export default function Badge({ children, variant = 'default', pulse, className = '' }: BadgeProps) {
  return (
    <span className={`relative inline-flex items-center ${className}`}>
      {pulse && (
        <span
          className="absolute inset-0 rounded-full border-2 border-accent-danger animate-pulse-ring"
        />
      )}
      <span
        className={`
          inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border
          ${variantStyles[variant]}
        `}
      >
        {children}
      </span>
    </span>
  )
}
