'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { LogIn } from 'lucide-react'

const ThreeBackground = dynamic(() => import('@/components/three/ThreeBackground'), {
  ssr: false,
})

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError('E-Mail oder Passwort ist falsch.')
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
              Einsatzplanung für SHK-Betriebe
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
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
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && (
              <p className="text-sm text-accent-danger bg-accent-danger/10 rounded-lg p-3">
                {error}
              </p>
            )}

            <Button type="submit" fullWidth size="lg" disabled={loading}>
              <LogIn size={18} />
              {loading ? 'Anmelden...' : 'Anmelden'}
            </Button>
          </form>

          <p className="text-center text-sm text-text-secondary mt-6">
            Noch kein Konto?{' '}
            <Link href="/register" className="text-accent-primary hover:underline">
              Jetzt registrieren
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
