'use client'

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useRef } from 'react'

interface CardProps {
  children: React.ReactNode
  className?: string
  noPadding?: boolean
  noTilt?: boolean
}

export default function Card({ children, className = '', noPadding, noTilt }: CardProps) {
  const ref = useRef<HTMLDivElement>(null)

  const x = useMotionValue(0.5)
  const y = useMotionValue(0.5)

  const rotateX = useSpring(useTransform(y, [0, 1], [8, -8]), { stiffness: 300, damping: 30 })
  const rotateY = useSpring(useTransform(x, [0, 1], [-8, 8]), { stiffness: 300, damping: 30 })

  const glowX = useSpring(useTransform(x, [0, 1], [0, 100]), { stiffness: 300, damping: 30 })
  const glowY = useSpring(useTransform(y, [0, 1], [0, 100]), { stiffness: 300, damping: 30 })

  function handleMouse(e: React.MouseEvent) {
    if (noTilt || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    x.set((e.clientX - rect.left) / rect.width)
    y.set((e.clientY - rect.top) / rect.height)
  }

  function handleLeave() {
    x.set(0.5)
    y.set(0.5)
  }

  if (noTilt) {
    return (
      <div
        className={`
          bg-surface border border-border rounded-xl
          ${noPadding ? '' : 'p-6'}
          ${className}
        `}
      >
        {children}
      </div>
    )
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={handleLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
      }}
      className={`
        bg-surface border border-border rounded-xl relative overflow-hidden
        ${noPadding ? '' : 'p-6'}
        ${className}
      `}
    >
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: useTransform(
            [glowX, glowY],
            ([gx, gy]) =>
              `radial-gradient(circle at ${gx}% ${gy}%, var(--glow-orange), transparent 60%)`
          ),
        }}
      />
      <div style={{ transform: 'translateZ(20px)' }} className="relative z-10">
        {children}
      </div>
    </motion.div>
  )
}
