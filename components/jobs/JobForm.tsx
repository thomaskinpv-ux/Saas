'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { Save } from 'lucide-react'

interface Customer {
  id: string
  name: string
  company: string | null
}

interface User {
  id: string
  full_name: string
  color: string
}

interface JobFormData {
  title: string
  description: string
  customer_id: string
  assigned_user_id: string
  priority: string
  scheduled_date: string
  scheduled_time_start: string
  scheduled_time_end: string
  address: string
  city: string
  zip: string
}

interface JobFormProps {
  initialData?: Partial<JobFormData>
  onSubmit: (data: JobFormData) => Promise<void>
  submitLabel?: string
}

export default function JobForm({ initialData, onSubmit, submitLabel = 'Auftrag erstellen' }: JobFormProps) {
  const [form, setForm] = useState<JobFormData>({
    title: '',
    description: '',
    customer_id: '',
    assigned_user_id: '',
    priority: 'normal',
    scheduled_date: '',
    scheduled_time_start: '',
    scheduled_time_end: '',
    address: '',
    city: '',
    zip: '',
    ...initialData,
  })
  const [customers, setCustomers] = useState<Customer[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    Promise.all([
      supabase.from('customers').select('id, name, company').is('deleted_at', null).order('name'),
      supabase.from('users').select('id, full_name, color').eq('active', true).order('full_name'),
    ]).then(([custResult, userResult]) => {
      setCustomers((custResult.data || []) as Customer[])
      setUsers((userResult.data || []) as User[])
    })
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await onSubmit(form)
    setLoading(false)
  }

  const update = (field: keyof JobFormData, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }))

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Input
        label="Auftragstitel *"
        placeholder="z.B. Heizungsanlage warten"
        value={form.title}
        onChange={(e) => update('title', e.target.value)}
        required
      />

      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1.5">Beschreibung</label>
        <textarea
          className="w-full px-4 py-2.5 rounded-lg bg-elevated border border-border text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary/50 transition-colors duration-200 min-h-[100px] resize-y"
          placeholder="Details zum Auftrag..."
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1.5">Kunde</label>
          <select
            className="w-full px-4 py-2.5 rounded-lg bg-elevated border border-border text-text-primary focus:outline-none focus:border-accent-primary"
            value={form.customer_id}
            onChange={(e) => update('customer_id', e.target.value)}
          >
            <option value="">Kein Kunde</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}{c.company ? ` (${c.company})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1.5">Monteur zuweisen</label>
          <select
            className="w-full px-4 py-2.5 rounded-lg bg-elevated border border-border text-text-primary focus:outline-none focus:border-accent-primary"
            value={form.assigned_user_id}
            onChange={(e) => update('assigned_user_id', e.target.value)}
          >
            <option value="">Nicht zugewiesen</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.full_name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1.5">Priorität</label>
          <select
            className="w-full px-4 py-2.5 rounded-lg bg-elevated border border-border text-text-primary focus:outline-none focus:border-accent-primary"
            value={form.priority}
            onChange={(e) => update('priority', e.target.value)}
          >
            <option value="normal">Normal</option>
            <option value="hoch">Hoch</option>
            <option value="notfall">Notfall</option>
          </select>
        </div>

        <Input
          label="Datum"
          type="date"
          value={form.scheduled_date}
          onChange={(e) => update('scheduled_date', e.target.value)}
        />

        <div className="grid grid-cols-2 gap-2">
          <Input
            label="Von"
            type="time"
            value={form.scheduled_time_start}
            onChange={(e) => update('scheduled_time_start', e.target.value)}
          />
          <Input
            label="Bis"
            type="time"
            value={form.scheduled_time_end}
            onChange={(e) => update('scheduled_time_end', e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <Input
            label="Adresse"
            placeholder="Straße + Hausnummer"
            value={form.address}
            onChange={(e) => update('address', e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Input
            label="PLZ"
            placeholder="12345"
            value={form.zip}
            onChange={(e) => update('zip', e.target.value)}
          />
          <Input
            label="Ort"
            placeholder="Stadt"
            value={form.city}
            onChange={(e) => update('city', e.target.value)}
          />
        </div>
      </div>

      <Button type="submit" size="lg" fullWidth disabled={loading}>
        <Save size={18} />
        {loading ? 'Wird gespeichert...' : submitLabel}
      </Button>
    </form>
  )
}
