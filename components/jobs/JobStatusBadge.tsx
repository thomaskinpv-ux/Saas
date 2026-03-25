'use client'

import Badge from '@/components/ui/Badge'
import { getStatusLabel, getPriorityLabel } from '@/lib/utils/formatters'

interface JobStatusBadgeProps {
  status: string
  priority?: string
}

const statusVariants: Record<string, 'blue' | 'default' | 'success' | 'muted'> = {
  offen: 'blue',
  in_bearbeitung: 'default',
  abgeschlossen: 'success',
  storniert: 'muted',
}

export default function JobStatusBadge({ status, priority }: JobStatusBadgeProps) {
  return (
    <div className="flex items-center gap-2">
      <Badge variant={statusVariants[status] || 'default'}>
        {getStatusLabel(status)}
      </Badge>
      {priority === 'notfall' && (
        <Badge variant="danger" pulse>
          {getPriorityLabel(priority)}
        </Badge>
      )}
      {priority === 'hoch' && (
        <Badge variant="warning">
          {getPriorityLabel(priority)}
        </Badge>
      )}
    </div>
  )
}
