'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/lib/hooks/useUser'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import PageTransition, { PageTransitionItem } from '@/components/ui/PageTransition'
import { getInitials } from '@/lib/utils/formatters'
import { UserPlus, Phone, Mail, Shield } from 'lucide-react'

interface Monteur {
  id: string
  full_name: string
  email: string
  role: string
  phone: string | null
  color: string
  active: boolean
  todayJobs?: number
}

const roleLabels: Record<string, string> = {
  chef: 'Chef',
  disponent: 'Disponent',
  monteur: 'Monteur',
}

const colorOptions = ['#FF6B2B', '#3B82F6', '#22C55E', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#EC4899']

export default function MonteurePage() {
  const { user } = useUser()
  const [monteure, setMonteure] = useState<Monteur[]>([])
  const [loading, setLoading] = useState(true)
  const [showInvite, setShowInvite] = useState(false)
  const [inviteForm, setInviteForm] = useState({ name: '', email: '', role: 'monteur', color: '#3B82F6' })
  const [inviting, setInviting] = useState(false)

  const loadMonteure = async () => {
    const supabase = createClient()
    const today = new Date().toISOString().split('T')[0]

    const { data: users } = await supabase
      .from('users')
      .select('*')
      .is('deleted_at', null)
      .order('full_name')

    if (users) {
      const { data: todayJobs } = await supabase
        .from('jobs')
        .select('assigned_user_id')
        .eq('scheduled_date', today)
        .is('deleted_at', null)
        .in('status', ['offen', 'in_bearbeitung'])

      const jobCounts: Record<string, number> = {}
      todayJobs?.forEach((j: any) => {
        if (j.assigned_user_id) {
          jobCounts[j.assigned_user_id] = (jobCounts[j.assigned_user_id] || 0) + 1
        }
      })

      setMonteure(users.map(u => ({ ...u, todayJobs: jobCounts[u.id] || 0 })) as Monteur[])
    }
    setLoading(false)
  }

  useEffect(() => {
    loadMonteure()
  }, [])

  const handleInvite = async () => {
    if (!user || !inviteForm.name || !inviteForm.email) return
    setInviting(true)

    const supabase = createClient()

    // Create auth user via signup (they'll need to set their password)
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: inviteForm.email,
      password: Math.random().toString(36).slice(-12) + 'A1!',
      options: { data: { full_name: inviteForm.name } },
    })

    if (authError || !authData.user) {
      alert('Fehler: ' + (authError?.message || 'Einladung fehlgeschlagen'))
      setInviting(false)
      return
    }

    const { error } = await supabase.from('users').insert({
      id: authData.user.id,
      org_id: user.org_id,
      full_name: inviteForm.name,
      email: inviteForm.email,
      role: inviteForm.role,
      color: inviteForm.color,
    })

    if (error) {
      alert('Fehler: ' + error.message)
    } else {
      setShowInvite(false)
      setInviteForm({ name: '', email: '', role: 'monteur', color: '#3B82F6' })
      loadMonteure()
    }
    setInviting(false)
  }

  const canManage = user?.role === 'chef' || user?.role === 'disponent'

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <PageTransition>
      <PageTransitionItem>
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-syne text-2xl font-bold text-text-primary">Monteure</h1>
          {canManage && (
            <Button onClick={() => setShowInvite(true)}>
              <UserPlus size={18} />
              <span className="hidden sm:inline">Einladen</span>
            </Button>
          )}
        </div>
      </PageTransitionItem>

      <PageTransitionItem>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {monteure.map((m) => (
            <Card key={m.id} noTilt>
              <div className="flex items-start gap-4">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                  style={{ backgroundColor: m.color }}
                >
                  {getInitials(m.full_name)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-text-primary truncate">{m.full_name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant={m.active ? 'blue' : 'muted'}>
                      {roleLabels[m.role]}
                    </Badge>
                    {m.todayJobs && m.todayJobs > 0 ? (
                      <Badge variant="success">Im Einsatz</Badge>
                    ) : (
                      <Badge variant="muted">Frei</Badge>
                    )}
                  </div>
                  <div className="mt-3 space-y-1 text-xs text-text-secondary">
                    <p className="flex items-center gap-1.5">
                      <Mail size={12} />
                      {m.email}
                    </p>
                    {m.phone && (
                      <p className="flex items-center gap-1.5">
                        <Phone size={12} />
                        {m.phone}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </PageTransitionItem>

      {/* Invite Modal */}
      <Modal isOpen={showInvite} onClose={() => setShowInvite(false)} title="Monteur einladen">
        <div className="space-y-4">
          <Input
            label="Name"
            placeholder="Max Mustermann"
            value={inviteForm.name}
            onChange={(e) => setInviteForm(p => ({ ...p, name: e.target.value }))}
          />
          <Input
            label="E-Mail"
            type="email"
            placeholder="max@betrieb.de"
            value={inviteForm.email}
            onChange={(e) => setInviteForm(p => ({ ...p, email: e.target.value }))}
          />
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Rolle</label>
            <select
              className="w-full px-4 py-2.5 rounded-lg bg-elevated border border-border text-text-primary"
              value={inviteForm.role}
              onChange={(e) => setInviteForm(p => ({ ...p, role: e.target.value }))}
            >
              <option value="monteur">Monteur</option>
              <option value="disponent">Disponent</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Farbe</label>
            <div className="flex gap-2">
              {colorOptions.map(c => (
                <button
                  key={c}
                  className={`w-8 h-8 rounded-full border-2 ${inviteForm.color === c ? 'border-white' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                  onClick={() => setInviteForm(p => ({ ...p, color: c }))}
                />
              ))}
            </div>
          </div>
          <Button fullWidth onClick={handleInvite} disabled={inviting}>
            <UserPlus size={16} />
            {inviting ? 'Wird eingeladen...' : 'Einladen'}
          </Button>
        </div>
      </Modal>
    </PageTransition>
  )
}
