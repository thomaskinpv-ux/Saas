'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/lib/hooks/useUser'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import PageTransition, { PageTransitionItem } from '@/components/ui/PageTransition'
import { Plus, Search, Phone, Mail, MapPin, Building } from 'lucide-react'

interface Customer {
  id: string
  name: string
  company: string | null
  address: string | null
  city: string | null
  zip: string | null
  phone: string | null
  email: string | null
}

export default function KundenPage() {
  const { user } = useUser()
  const router = useRouter()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ name: '', company: '', address: '', city: '', zip: '', phone: '', email: '' })
  const [saving, setSaving] = useState(false)

  const loadCustomers = async () => {
    const supabase = createClient()
    let query = supabase.from('customers').select('*').is('deleted_at', null).order('name')
    if (search) query = query.or(`name.ilike.%${search}%,company.ilike.%${search}%`)
    const { data } = await query
    setCustomers((data || []) as Customer[])
    setLoading(false)
  }

  useEffect(() => {
    loadCustomers()
  }, [search])

  const handleCreate = async () => {
    if (!user || !form.name) return
    setSaving(true)
    const supabase = createClient()
    const { error } = await supabase.from('customers').insert({
      org_id: user.org_id,
      name: form.name,
      company: form.company || null,
      address: form.address || null,
      city: form.city || null,
      zip: form.zip || null,
      phone: form.phone || null,
      email: form.email || null,
    })
    if (!error) {
      setShowCreate(false)
      setForm({ name: '', company: '', address: '', city: '', zip: '', phone: '', email: '' })
      loadCustomers()
    }
    setSaving(false)
  }

  return (
    <PageTransition>
      <PageTransitionItem>
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-syne text-2xl font-bold text-text-primary">Kunden</h1>
          <Button onClick={() => setShowCreate(true)}>
            <Plus size={18} />
            <span className="hidden sm:inline">Neuer Kunde</span>
          </Button>
        </div>
      </PageTransitionItem>

      <PageTransitionItem>
        <div className="relative mb-6">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-elevated border border-border text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
            placeholder="Kunden suchen..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </PageTransitionItem>

      <PageTransitionItem>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : customers.length === 0 ? (
          <div className="text-center py-12 text-text-secondary">
            {search ? 'Keine Kunden gefunden.' : 'Noch keine Kunden angelegt.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {customers.map((c) => (
              <Card key={c.id} noTilt className="cursor-pointer hover:border-accent-primary/30" >
                <div onClick={() => router.push(`/kunden/${c.id}`)}>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-accent-primary/20 flex items-center justify-center text-accent-primary flex-shrink-0">
                      <Building size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-text-primary truncate">{c.name}</h3>
                      {c.company && <p className="text-xs text-text-secondary">{c.company}</p>}
                    </div>
                  </div>
                  <div className="mt-3 space-y-1 text-xs text-text-muted">
                    {c.phone && (
                      <p className="flex items-center gap-1.5"><Phone size={11} />{c.phone}</p>
                    )}
                    {c.email && (
                      <p className="flex items-center gap-1.5"><Mail size={11} />{c.email}</p>
                    )}
                    {c.city && (
                      <p className="flex items-center gap-1.5"><MapPin size={11} />{c.zip} {c.city}</p>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </PageTransitionItem>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Neuer Kunde">
        <div className="space-y-4">
          <Input label="Name *" placeholder="Max Mustermann" value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} />
          <Input label="Firma" placeholder="Mustermann GmbH" value={form.company} onChange={(e) => setForm(p => ({ ...p, company: e.target.value }))} />
          <Input label="Adresse" placeholder="Musterstr. 1" value={form.address} onChange={(e) => setForm(p => ({ ...p, address: e.target.value }))} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="PLZ" placeholder="12345" value={form.zip} onChange={(e) => setForm(p => ({ ...p, zip: e.target.value }))} />
            <Input label="Ort" placeholder="Stadt" value={form.city} onChange={(e) => setForm(p => ({ ...p, city: e.target.value }))} />
          </div>
          <Input label="Telefon" placeholder="+49 123 456789" value={form.phone} onChange={(e) => setForm(p => ({ ...p, phone: e.target.value }))} />
          <Input label="E-Mail" type="email" placeholder="kunde@firma.de" value={form.email} onChange={(e) => setForm(p => ({ ...p, email: e.target.value }))} />
          <Button fullWidth onClick={handleCreate} disabled={saving}>
            {saving ? 'Wird gespeichert...' : 'Kunde anlegen'}
          </Button>
        </div>
      </Modal>
    </PageTransition>
  )
}
