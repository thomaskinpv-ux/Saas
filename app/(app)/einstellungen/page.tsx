'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/lib/hooks/useUser'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Badge from '@/components/ui/Badge'
import PageTransition, { PageTransitionItem } from '@/components/ui/PageTransition'
import { Save, Building, User, Shield } from 'lucide-react'

export default function EinstellungenPage() {
  const { user, org } = useUser()
  const [orgName, setOrgName] = useState(org?.name || '')
  const [orgPhone, setOrgPhone] = useState(org?.phone || '')
  const [orgAddress, setOrgAddress] = useState(org?.address || '')
  const [userName, setUserName] = useState(user?.full_name || '')
  const [userPhone, setUserPhone] = useState(user?.phone || '')
  const [saving, setSaving] = useState(false)
  const [savedMsg, setSavedMsg] = useState('')

  const saveOrg = async () => {
    if (!org) return
    setSaving(true)
    const supabase = createClient()
    await supabase.from('organizations').update({
      name: orgName,
      phone: orgPhone || null,
      address: orgAddress || null,
    }).eq('id', org.id)
    setSaving(false)
    setSavedMsg('Betriebsdaten gespeichert!')
    setTimeout(() => setSavedMsg(''), 3000)
  }

  const saveProfile = async () => {
    if (!user) return
    setSaving(true)
    const supabase = createClient()
    await supabase.from('users').update({
      full_name: userName,
      phone: userPhone || null,
    }).eq('id', user.id)
    setSaving(false)
    setSavedMsg('Profil gespeichert!')
    setTimeout(() => setSavedMsg(''), 3000)
  }

  const planLabels: Record<string, string> = {
    starter: 'Starter (Kostenlos)',
    profi: 'Profi',
    meister: 'Meister',
  }

  return (
    <PageTransition>
      <PageTransitionItem>
        <h1 className="font-syne text-2xl font-bold text-text-primary mb-6">Einstellungen</h1>
        {savedMsg && (
          <div className="mb-4 p-3 bg-accent-success/10 text-accent-success text-sm rounded-lg">
            {savedMsg}
          </div>
        )}
      </PageTransitionItem>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PageTransitionItem>
          <Card noTilt>
            <h2 className="font-syne text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
              <Building size={20} />
              Betrieb
            </h2>
            <div className="space-y-4">
              <Input label="Betriebsname" value={orgName} onChange={(e) => setOrgName(e.target.value)} />
              <Input label="Telefon" value={orgPhone} onChange={(e) => setOrgPhone(e.target.value)} />
              <Input label="Adresse" value={orgAddress} onChange={(e) => setOrgAddress(e.target.value)} />
              <div>
                <p className="text-sm text-text-secondary mb-1">Aktueller Plan</p>
                <Badge variant="default">{planLabels[org?.plan || 'starter']}</Badge>
              </div>
              <Button onClick={saveOrg} disabled={saving}>
                <Save size={16} />
                Speichern
              </Button>
            </div>
          </Card>
        </PageTransitionItem>

        <PageTransitionItem>
          <Card noTilt>
            <h2 className="font-syne text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
              <User size={20} />
              Mein Profil
            </h2>
            <div className="space-y-4">
              <Input label="Name" value={userName} onChange={(e) => setUserName(e.target.value)} />
              <Input label="E-Mail" value={user?.email || ''} disabled />
              <Input label="Telefon" value={userPhone} onChange={(e) => setUserPhone(e.target.value)} />
              <div>
                <p className="text-sm text-text-secondary mb-1">Rolle</p>
                <Badge variant="blue">
                  <Shield size={12} className="mr-1" />
                  {user?.role === 'chef' ? 'Chef' : user?.role === 'disponent' ? 'Disponent' : 'Monteur'}
                </Badge>
              </div>
              <Button onClick={saveProfile} disabled={saving}>
                <Save size={16} />
                Speichern
              </Button>
            </div>
          </Card>
        </PageTransitionItem>
      </div>
    </PageTransition>
  )
}
