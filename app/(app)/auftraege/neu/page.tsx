'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/lib/hooks/useUser'
import Card from '@/components/ui/Card'
import JobForm from '@/components/jobs/JobForm'
import PageTransition, { PageTransitionItem } from '@/components/ui/PageTransition'

export default function NeuerAuftragPage() {
  const router = useRouter()
  const { user } = useUser()

  const handleSubmit = async (data: any) => {
    if (!user) return
    const supabase = createClient()

    const { data: job, error } = await supabase
      .from('jobs')
      .insert({
        ...data,
        org_id: user.org_id,
        customer_id: data.customer_id || null,
        assigned_user_id: data.assigned_user_id || null,
      })
      .select()
      .single()

    if (error) {
      alert('Fehler beim Erstellen: ' + error.message)
      return
    }

    router.push(`/auftraege/${job.id}`)
  }

  return (
    <PageTransition>
      <PageTransitionItem>
        <h1 className="font-syne text-2xl font-bold text-text-primary mb-6">
          Neuer Auftrag
        </h1>
      </PageTransitionItem>
      <PageTransitionItem>
        <Card noTilt className="max-w-3xl">
          <JobForm onSubmit={handleSubmit} />
        </Card>
      </PageTransitionItem>
    </PageTransition>
  )
}
