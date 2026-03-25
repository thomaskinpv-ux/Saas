'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/lib/hooks/useUser'
import Card from '@/components/ui/Card'
import CountUp from '@/components/ui/CountUp'
import PageTransition, { PageTransitionItem } from '@/components/ui/PageTransition'
import JobStatusBadge from '@/components/jobs/JobStatusBadge'
import Button from '@/components/ui/Button'
import { getGreeting, getInitials, formatTime } from '@/lib/utils/formatters'
import { Plus, Briefcase, Users, AlertTriangle, ClipboardList } from 'lucide-react'
import type { Job } from '@/lib/hooks/useJobs'

interface DashboardStats {
  todayJobs: number
  activeWorkers: number
  openJobs: number
  emergencies: number
}

export default function DashboardPage() {
  const { user, loading: userLoading } = useUser()
  const [stats, setStats] = useState<DashboardStats>({ todayJobs: 0, activeWorkers: 0, openJobs: 0, emergencies: 0 })
  const [todayJobs, setTodayJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    if (userLoading) return

    async function loadDashboard() {
      const supabase = createClient()
      const today = new Date().toISOString().split('T')[0]

      const [jobsToday, openJobs, emergencies, workers] = await Promise.all([
        supabase
          .from('jobs')
          .select('*, customer:customers(name, company), assigned_user:users!jobs_assigned_user_id_fkey(full_name, color)')
          .eq('scheduled_date', today)
          .is('deleted_at', null),
        supabase
          .from('jobs')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'offen')
          .is('deleted_at', null),
        supabase
          .from('jobs')
          .select('id', { count: 'exact', head: true })
          .eq('priority', 'notfall')
          .in('status', ['offen', 'in_bearbeitung'])
          .is('deleted_at', null),
        supabase
          .from('users')
          .select('id', { count: 'exact', head: true })
          .eq('active', true),
      ])

      const todayJobsList = (jobsToday.data || []) as Job[]
      const activeWorkersToday = new Set(todayJobsList.filter(j => j.assigned_user_id && j.status === 'in_bearbeitung').map(j => j.assigned_user_id)).size

      setStats({
        todayJobs: todayJobsList.length,
        activeWorkers: activeWorkersToday,
        openJobs: openJobs.count || 0,
        emergencies: emergencies.count || 0,
      })
      setTodayJobs(todayJobsList)
      setLoading(false)
    }

    loadDashboard()
  }, [userLoading])

  if (userLoading || loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const firstName = user?.full_name.split(' ')[0] || 'User'

  const statCards = [
    { label: 'Aufträge heute', value: stats.todayJobs, icon: Briefcase, color: 'text-accent-primary' },
    { label: 'Monteure im Einsatz', value: stats.activeWorkers, icon: Users, color: 'text-accent-blue' },
    { label: 'Offene Aufträge', value: stats.openJobs, icon: ClipboardList, color: 'text-accent-warning' },
    { label: 'Notfälle', value: stats.emergencies, icon: AlertTriangle, color: 'text-accent-danger', pulse: stats.emergencies > 0 },
  ]

  return (
    <PageTransition>
      <PageTransitionItem>
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-syne text-2xl md:text-3xl font-bold text-text-primary">
            {getGreeting()}, {firstName}.
          </h1>
          <Button onClick={() => router.push('/auftraege/neu')}>
            <Plus size={18} />
            Neuer Auftrag
          </Button>
        </div>
      </PageTransitionItem>

      {/* Stats Grid */}
      <PageTransitionItem>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((stat) => (
            <Card key={stat.label}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-text-secondary">{stat.label}</p>
                  <div className="text-3xl font-syne font-bold mt-1">
                    <CountUp end={stat.value} className={stat.pulse ? 'text-accent-danger' : 'text-text-primary'} />
                  </div>
                </div>
                <div className={`p-2 rounded-lg bg-elevated ${stat.color} relative`}>
                  {stat.pulse && (
                    <span className="absolute inset-0 rounded-lg border-2 border-accent-danger animate-pulse-ring" />
                  )}
                  <stat.icon size={20} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </PageTransitionItem>

      {/* Today's Jobs */}
      <PageTransitionItem>
        <Card noTilt>
          <h2 className="font-syne text-lg font-bold text-text-primary mb-4">
            Heute im Einsatz
          </h2>
          {todayJobs.length === 0 ? (
            <p className="text-text-secondary text-sm py-4">
              Keine Aufträge für heute geplant.
            </p>
          ) : (
            <div className="space-y-3">
              {todayJobs.map((job) => (
                <div
                  key={job.id}
                  onClick={() => router.push(`/auftraege/${job.id}`)}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-elevated/50 cursor-pointer transition-colors"
                >
                  {job.assigned_user ? (
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                      style={{ backgroundColor: job.assigned_user.color }}
                    >
                      {getInitials(job.assigned_user.full_name)}
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-elevated flex items-center justify-center text-text-muted flex-shrink-0">
                      ?
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">{job.title}</p>
                    <p className="text-xs text-text-secondary truncate">
                      {job.customer?.name || 'Kein Kunde'}
                      {job.scheduled_time_start && ` · ${formatTime(job.scheduled_time_start)}`}
                      {job.scheduled_time_end && `–${formatTime(job.scheduled_time_end)}`}
                    </p>
                  </div>
                  <JobStatusBadge status={job.status} priority={job.priority} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </PageTransitionItem>
    </PageTransition>
  )
}
