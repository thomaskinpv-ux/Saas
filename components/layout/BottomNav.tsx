'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  ClipboardList,
  Calendar,
  Users,
  Settings,
} from 'lucide-react'

const navItems = [
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/auftraege', label: 'Aufträge', icon: ClipboardList },
  { href: '/kalender', label: 'Kalender', icon: Calendar },
  { href: '/monteure', label: 'Team', icon: Users },
  { href: '/einstellungen', label: 'Mehr', icon: Settings },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-surface/90 backdrop-blur-xl border-t border-border">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href)
          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center justify-center gap-0.5 flex-1 py-2"
            >
              <motion.div
                animate={{ scale: isActive ? 1.1 : 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <Icon
                  size={22}
                  className={isActive ? 'text-accent-primary' : 'text-text-muted'}
                />
              </motion.div>
              <span
                className={`text-[10px] font-medium ${
                  isActive ? 'text-accent-primary' : 'text-text-muted'
                }`}
              >
                {item.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="bottom-nav-dot"
                  className="w-1 h-1 rounded-full bg-accent-primary mt-0.5"
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                />
              )}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
