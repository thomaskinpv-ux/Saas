'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

interface AppUser {
  id: string
  org_id: string
  full_name: string
  email: string
  role: 'chef' | 'disponent' | 'monteur'
  phone: string | null
  color: string
  active: boolean
}

interface Organization {
  id: string
  name: string
  plan: string
  owner_email: string
  phone: string | null
  address: string | null
}

export function useUser() {
  const [authUser, setAuthUser] = useState<User | null>(null)
  const [user, setUser] = useState<AppUser | null>(null)
  const [org, setOrg] = useState<Organization | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    async function loadUser() {
      try {
        const { data: { user: au } } = await supabase.auth.getUser()
        if (!au) {
          setLoading(false)
          return
        }
        setAuthUser(au)

        const { data: appUser } = await supabase
          .from('users')
          .select('*')
          .eq('id', au.id)
          .single()

        if (appUser) {
          setUser(appUser as AppUser)

          const { data: orgData } = await supabase
            .from('organizations')
            .select('*')
            .eq('id', appUser.org_id)
            .single()

          if (orgData) setOrg(orgData as Organization)
        }
      } catch (error) {
        console.error('Error loading user:', error)
      } finally {
        setLoading(false)
      }
    }

    loadUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      loadUser()
    })

    return () => subscription.unsubscribe()
  }, [])

  return { authUser, user, org, loading }
}
