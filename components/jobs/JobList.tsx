'use client'

import { useRouter } from 'next/navigation'
import JobStatusBadge from '@/components/jobs/JobStatusBadge'
import { getInitials, formatDate, formatTime } from '@/lib/utils/formatters'
import type { Job } from '@/lib/hooks/useJobs'

interface JobListProps {
  jobs: Job[]
}

export default function JobList({ jobs }: JobListProps) {
  const router = useRouter()

  if (jobs.length === 0) {
    return (
      <div className="text-center py-12 text-text-secondary">
        Keine Aufträge gefunden.
      </div>
    )
  }

  return (
    <div className="bg-surface border border-border rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left text-xs font-medium text-text-muted px-4 py-3">Auftrag</th>
              <th className="text-left text-xs font-medium text-text-muted px-4 py-3 hidden sm:table-cell">Kunde</th>
              <th className="text-left text-xs font-medium text-text-muted px-4 py-3 hidden md:table-cell">Monteur</th>
              <th className="text-left text-xs font-medium text-text-muted px-4 py-3 hidden lg:table-cell">Datum</th>
              <th className="text-left text-xs font-medium text-text-muted px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr
                key={job.id}
                onClick={() => router.push(`/auftraege/${job.id}`)}
                className="border-b border-border last:border-0 hover:bg-elevated/50 cursor-pointer transition-colors"
              >
                <td className="px-4 py-3">
                  <p className="text-sm font-medium text-text-primary">{job.title}</p>
                  <p className="text-xs text-text-muted sm:hidden">{job.customer?.name}</p>
                </td>
                <td className="px-4 py-3 hidden sm:table-cell">
                  <p className="text-sm text-text-secondary">{job.customer?.name || '—'}</p>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  {job.assigned_user ? (
                    <div className="flex items-center gap-2">
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                        style={{ backgroundColor: job.assigned_user.color }}
                      >
                        {getInitials(job.assigned_user.full_name)}
                      </div>
                      <span className="text-sm text-text-secondary">{job.assigned_user.full_name}</span>
                    </div>
                  ) : (
                    <span className="text-sm text-text-muted">Nicht zugewiesen</span>
                  )}
                </td>
                <td className="px-4 py-3 hidden lg:table-cell">
                  <span className="text-sm text-text-secondary">
                    {job.scheduled_date ? formatDate(job.scheduled_date) : '—'}
                    {job.scheduled_time_start && ` ${formatTime(job.scheduled_time_start)}`}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <JobStatusBadge status={job.status} priority={job.priority} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
