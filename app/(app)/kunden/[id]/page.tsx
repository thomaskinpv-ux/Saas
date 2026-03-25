'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import PageTransition, { PageTransitionItem } from '@/components/ui/PageTransition'
import JobStatusBadge from '@/components/jobs/JobStatusBadge'
import { formatDate } from '@/lib/utils/formatters'
import { ArrowLeft, Phone, Mail, MapPin, Building } from 'lucide-react'

export default function KundenDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [customer, setCustomer] = useState<any>(null)
  const [jobs, setJobs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const [custResult, jobsResult] = await Promise.all([
        supabase.from('customers').select('*').eq('id', params.id).single(),
        supabase.from('jobs').select('id, title, status, priority, scheduled_date').eq('customer_id', params.id).is('deleted_at', null).order('scheduled_date', { ascending: false }),
      ])
      setCustomer(custResult.data)
      setJobs(jobsResult.data || [])
      setLoading(false)
    }
    load()
  }, [params.id])

  if (loading) {
    return <div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" /></div>
  }

  if (!customer) return <div className="text-text-secondary text-center py-12">Kunde nicht gefunden.</div>

  return (
    <PageTransition>
      <PageTransitionItem>
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-elevated text-text-secondary">
            <ArrowLeft size={20} />
          </button>
          <h1 className="font-syne text-2xl font-bold text-text-primary">{customer.name}</h1>
        </div>
      </PageTransitionItem>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <PageTransitionItem>
          <Card noTilt>
            <h2 className="font-syne text-lg font-bold text-text-primary mb-4">Stammdaten</h2>
            <div className="space-y-3 text-sm">
              {customer.company && (
                <p className="flex items-center gap-2 text-text-secondary"><Building size={16} />{customer.company}</p>
              )}
              {customer.address && (
                <p className="flex items-center gap-2 text-text-secondary"><MapPin size={16} />{customer.address}, {customer.zip} {customer.city}</p>
              )}
              {customer.phone && (
                <p className="flex items-center gap-2 text-text-secondary"><Phone size={16} />{customer.phone}</p>
              )}
              {customer.email && (
                <p className="flex items-center gap-2 text-text-secondary"><Mail size={16} />{customer.email}</p>
              )}
              {customer.notes && (
                <div className="pt-3 border-t border-border">
                  <p className="text-text-muted text-xs mb-1">Notizen</p>
                  <p className="text-text-secondary">{customer.notes}</p>
                </div>
              )}
            </div>
          </Card>
        </PageTransitionItem>

        <PageTransitionItem className="lg:col-span-2">
          <Card noTilt>
            <h2 className="font-syne text-lg font-bold text-text-primary mb-4">Aufträge ({jobs.length})</h2>
            {jobs.length === 0 ? (
              <p className="text-text-secondary text-sm">Noch keine Aufträge.</p>
            ) : (
              <div className="space-y-2">
                {jobs.map((j: any) => (
                  <div
                    key={j.id}
                    onClick={() => router.push(`/auftraege/${j.id}`)}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-elevated/50 cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-medium text-text-primary">{j.title}</p>
                      {j.scheduled_date && <p className="text-xs text-text-muted">{formatDate(j.scheduled_date)}</p>}
                    </div>
                    <JobStatusBadge status={j.status} priority={j.priority} />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </PageTransitionItem>
      </div>
    </PageTransition>
  )
}
