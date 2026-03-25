'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { UserPlus } from 'lucide-react'

const ThreeBackground = dynamic(() => import('@/components/three/ThreeBackground'), {
  ssr: false,
})

export default function RegisterPage() {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const supabase = createClient()

    // 1. Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: `${firstName} ${lastName}`,
          company_name: companyName,
        },
      },
    })

    if (authError || !authData.user) {
      setError(authError?.message || 'Registrierung fehlgeschlagen.')
      setLoading(false)
      return
    }

    // 2. Create organization
    const { data: org, error: orgError } = await supabase
      .from('organizations')
      .insert({
        name: companyName,
        owner_email: email,
        plan: 'starter',
      })
      .select()
      .single()

    if (orgError || !org) {
      setError('Betrieb konnte nicht erstellt werden.')
      setLoading(false)
      return
    }

    // 3. Create user profile
    const { error: profileError } = await supabase
      .from('users')
      .insert({
        id: authData.user.id,
        org_id: org.id,
        full_name: `${firstName} ${lastName}`,
        email,
        role: 'chef',
        color: '#FF6B2B',
      })

    if (profileError) {
      setError('Profil konnte nicht erstellt werden.')
      setLoading(false)
      return
    }

    router.push('/dashboard')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-base">
      <ThreeBackground />
      <div className="relative z-10 w-full max-w-md">
        <div
          className="rounded-2xl p-8 border border-border"
          style={{
            backdropFilter: 'blur(20px)',
            background: 'rgba(19, 19, 26, 0.8)',
          }}
        >
          {/* Logo */}
          <div className="text-center mb-8">
            <h1 className="font-syne text-4xl font-bold text-text-primary">
              Dispo<span className="text-accent-primary">P</span>ilot
            </h1>
            <p className="text-text-secondary mt-2">
              Kostenlos starten — kein Abo nötig
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Vorname"
                placeholder="Max"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
              <Input
                label="Nachname"
                placeholder="Mustermann"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
            <Input
              label="Betriebsname"
              placeholder="Mustermann SHK GmbH"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
            />
            <Input
              label="E-Mail"
              type="email"
              placeholder="name@betrieb.de"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Passwort"
              type="password"
              placeholder="Min. 6 Zeichen"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />

            {error && (
              <p className="text-sm text-accent-danger bg-accent-danger/10 rounded-lg p-3">
                {error}
              </p>
            )}

            <Button type="submit" fullWidth size="lg" disabled={loading}>
              <UserPlus size={18} />
              {loading ? 'Wird erstellt...' : 'Betrieb registrieren'}
            </Button>
          </form>

          <p className="text-center text-sm text-text-secondary mt-6">
            Bereits registriert?{' '}
            <Link href="/login" className="text-accent-primary hover:underline">
              Anmelden
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
