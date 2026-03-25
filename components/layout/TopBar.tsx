'use client'

import { useUser } from '@/lib/hooks/useUser'
import { getGreeting, getInitials } from '@/lib/utils/formatters'
import { Bell, LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function TopBar() {
  const { user } = useUser()
  const router = useRouter()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <header className="h-16 bg-surface/80 backdrop-blur-xl border-b border-border flex items-center justify-between px-6 sticky top-0 z-20">
      <div>
        <h1 className="font-syne text-lg font-bold text-text-primary md:hidden">
          Dispo<span className="text-accent-primary">P</span>ilot
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2 rounded-lg hover:bg-elevated transition-colors text-text-secondary hover:text-text-primary relative">
          <Bell size={20} />
        </button>

        <div className="flex items-center gap-3">
          {user && (
            <>
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                style={{ backgroundColor: user.color }}
              >
                {getInitials(user.full_name)}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-text-primary">{user.full_name}</p>
                <p className="text-xs text-text-secondary capitalize">{user.role}</p>
              </div>
            </>
          )}
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg hover:bg-elevated transition-colors text-text-secondary hover:text-accent-danger"
            title="Abmelden"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  )
}
