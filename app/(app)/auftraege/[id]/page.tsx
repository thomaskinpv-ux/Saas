'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/lib/hooks/useUser'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import JobStatusBadge from '@/components/jobs/JobStatusBadge'
import PageTransition, { PageTransitionItem } from '@/components/ui/PageTransition'
import { formatDate, formatTime, getInitials } from '@/lib/utils/formatters'
import { ArrowLeft, MapPin, Clock, FileText, Edit, Trash2 } from 'lucide-react'
import type { Job } from '@/lib/hooks/useJobs'

export default function AuftragDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useUser()
  const [job, setJob] = useState<Job | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadJob() {
      const supabase = createClient()
      const { data } = await supabase
        .from('jobs')
        .select('*, customer:customers(name, company, address, city, zip, phone, email), assigned_user:users!jobs_assigned_user_id_fkey(full_name, color, phone)')
        .eq('id', params.id)
        .single()

      setJob(data as Job)
      setLoading(false)
    }
    loadJob()
  }, [params.id])

  const updateStatus = async (status: Job['status']) => {
    if (!job) return
    const supabase = createClient()
    const updates: Record<string, unknown> = { status }
    if (status === 'abgeschlossen') updates.completed_at = new Date().toISOString()

    await supabase.from('jobs').update(updates).eq('id', job.id)
    setJob({ ...job, status })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!job) {
    return <div className="text-text-secondary text-center py-12">Auftrag nicht gefunden.</div>
  }

  const canEdit = user?.role === 'chef' || user?.role === 'disponent'
  const fullAddress = [job.address, job.zip, job.city].filter(Boolean).join(', ')

  return (
    <PageTransition>
      <PageTransitionItem>
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-elevated text-text-secondary">
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1">
            <h1 className="font-syne text-xl md:text-2xl font-bold text-text-primary">{job.title}</h1>
            <div className="flex items-center gap-2 mt-1">
              <JobStatusBadge status={job.status} priority={job.priority} />
            </div>
          </div>
          <Button onClick={() => router.push(`/auftraege/${job.id}/arbeitszettel`)} variant="primary">
            <FileText size={18} />
            <span className="hidden sm:inline">Arbeitszettel</span>
          </Button>
        </div>
      </PageTransitionItem>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <PageTransitionItem className="lg:col-span-2">
          <Card noTilt>
            <h2 className="font-syne text-lg font-bold text-text-primary mb-4">Details</h2>

            {job.description && (
              <p className="text-text-secondary text-sm mb-4">{job.description}</p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              {job.customer && (
                <div>
                  <p className="text-text-muted mb-1">Kunde</p>
                  <p className="text-text-primary font-medium">{(job.customer as any).name}</p>
                  {(job.customer as any).company && (
                    <p className="text-text-secondary text-xs">{(job.customer as any).company}</p>
                  )}
                </div>
              )}

              {fullAddress && (
                <div>
                  <p className="text-text-muted mb-1">Adresse</p>
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(fullAddress)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent-primary hover:underline flex items-center gap-1"
                  >
                    <MapPin size={14} />
                    {fullAddress}
                  </a>
                </div>
              )}

              {job.scheduled_date && (
                <div>
                  <p className="text-text-muted mb-1">Termin</p>
                  <p className="text-text-primary flex items-center gap-1">
                    <Clock size={14} />
                    {formatDate(job.scheduled_date)}
                    {job.scheduled_time_start && ` ${formatTime(job.scheduled_time_start)}`}
                    {job.scheduled_time_end && `–${formatTime(job.scheduled_time_end)}`}
                  </p>
                </div>
              )}

              {job.assigned_user && (
                <div>
                  <p className="text-text-muted mb-1">Monteur</p>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                      style={{ backgroundColor: job.assigned_user.color }}
                    >
                      {getInitials(job.assigned_user.full_name)}
                    </div>
                    <span className="text-text-primary">{job.assigned_user.full_name}</span>
                  </div>
                </div>
              )}
            </div>

            {job.internal_notes && (
              <div className="mt-4 pt-4 border-t border-border">
                <p className="text-text-muted text-xs mb-1">Interne Notizen</p>
                <p className="text-text-secondary text-sm">{job.internal_notes}</p>
              </div>
            )}
          </Card>
        </PageTransitionItem>

        <PageTransitionItem>
          <Card noTilt>
            <h2 className="font-syne text-lg font-bold text-text-primary mb-4">Aktionen</h2>
            <div className="space-y-2">
              {job.status === 'offen' && (
                <Button fullWidth variant="primary" onClick={() => updateStatus('in_bearbeitung')}>
                  Starten
                </Button>
              )}
              {job.status === 'in_bearbeitung' && (
                <Button fullWidth variant="primary" onClick={() => updateStatus('abgeschlossen')}>
                  Abschließen
                </Button>
              )}
              {job.status !== 'storniert' && job.status !== 'abgeschlossen' && (
                <Button fullWidth variant="danger" onClick={() => updateStatus('storniert')}>
                  Stornieren
                </Button>
              )}
              <Button fullWidth variant="secondary" onClick={() => router.push(`/auftraege/${job.id}/arbeitszettel`)}>
                <FileText size={16} />
                Arbeitszettel öffnen
              </Button>
            </div>
          </Card>
        </PageTransitionItem>
      </div>
    </PageTransition>
  )
}
