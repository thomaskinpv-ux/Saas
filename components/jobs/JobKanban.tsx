'use client'

import { motion, Reorder } from 'framer-motion'
import JobCard from '@/components/jobs/JobCard'
import type { Job } from '@/lib/hooks/useJobs'

interface JobKanbanProps {
  jobs: Job[]
  onStatusChange: (jobId: string, newStatus: Job['status']) => void
}

const columns: { status: Job['status']; label: string; color: string }[] = [
  { status: 'offen', label: 'Offen', color: 'border-accent-blue' },
  { status: 'in_bearbeitung', label: 'In Bearbeitung', color: 'border-accent-primary' },
  { status: 'abgeschlossen', label: 'Abgeschlossen', color: 'border-accent-success' },
  { status: 'storniert', label: 'Storniert', color: 'border-text-muted' },
]

export default function JobKanban({ jobs, onStatusChange }: JobKanbanProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {columns.map((col) => {
        const columnJobs = jobs.filter((j) => j.status === col.status)

        return (
          <div key={col.status} className="flex flex-col">
            <div className={`flex items-center gap-2 mb-3 pb-2 border-b-2 ${col.color}`}>
              <h3 className="text-sm font-medium text-text-primary">{col.label}</h3>
              <span className="text-xs text-text-muted bg-elevated px-2 py-0.5 rounded-full">
                {columnJobs.length}
              </span>
            </div>

            <div className="space-y-3 flex-1 min-h-[200px]">
              {columnJobs.map((job) => (
                <motion.div
                  key={job.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <JobCard job={job} compact />
                </motion.div>
              ))}

              {columnJobs.length === 0 && (
                <div className="flex items-center justify-center h-24 border border-dashed border-border rounded-lg">
                  <p className="text-xs text-text-muted">Keine Aufträge</p>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
