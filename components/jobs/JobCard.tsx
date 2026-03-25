'use client'

import { useRouter } from 'next/navigation'
import Card from '@/components/ui/Card'
import JobStatusBadge from '@/components/jobs/JobStatusBadge'
import { getInitials, formatDate, formatTime } from '@/lib/utils/formatters'
import { MapPin, Clock } from 'lucide-react'
import type { Job } from '@/lib/hooks/useJobs'

interface JobCardProps {
  job: Job
  compact?: boolean
}

export default function JobCard({ job, compact }: JobCardProps) {
  const router = useRouter()

  return (
    <Card
      className="cursor-pointer hover:border-accent-primary/30 transition-colors"
      noTilt={compact}
    >
      <div onClick={() => router.push(`/auftraege/${job.id}`)}>
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-medium text-text-primary text-sm truncate flex-1 mr-2">
            {job.title}
          </h3>
          <JobStatusBadge status={job.status} priority={job.priority} />
        </div>

        {job.customer && (
          <p className="text-xs text-text-secondary mb-2">{job.customer.name}</p>
        )}

        <div className="flex items-center gap-3 text-xs text-text-muted">
          {job.scheduled_date && (
            <span className="flex items-center gap-1">
              <Clock size={12} />
              {formatDate(job.scheduled_date)}
              {job.scheduled_time_start && ` ${formatTime(job.scheduled_time_start)}`}
            </span>
          )}
          {job.address && (
            <span className="flex items-center gap-1 truncate">
              <MapPin size={12} />
              {job.city || job.address}
            </span>
          )}
        </div>

        {job.assigned_user && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border">
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
              style={{ backgroundColor: job.assigned_user.color }}
            >
              {getInitials(job.assigned_user.full_name)}
            </div>
            <span className="text-xs text-text-secondary">{job.assigned_user.full_name}</span>
          </div>
        )}
      </div>
    </Card>
  )
}
