'use client'

import { useEffect, useState, useRef } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { createClient } from '@/lib/supabase/client'
import type { Job } from '@/lib/hooks/useJobs'

const statusColors: Record<string, string> = {
  offen: '#3B82F6',
  in_bearbeitung: '#FF6B2B',
  abgeschlossen: '#22C55E',
  storniert: '#4A4A6A',
}

interface CalendarEvent {
  id: string
  title: string
  start: string
  end?: string
  backgroundColor: string
  borderColor: string
  textColor: string
  extendedProps: {
    status: string
    priority: string
    customerName?: string
    assignedUser?: string
    assignedColor?: string
  }
}

export default function DispoKalender() {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [unplanned, setUnplanned] = useState<Job[]>([])
  const calendarRef = useRef<any>(null)

  const loadEvents = async () => {
    const supabase = createClient()

    const { data: jobs } = await supabase
      .from('jobs')
      .select('*, customer:customers(name), assigned_user:users!jobs_assigned_user_id_fkey(full_name, color)')
      .is('deleted_at', null)

    if (!jobs) return

    const planned: CalendarEvent[] = []
    const unplannedJobs: Job[] = []

    jobs.forEach((job: any) => {
      if (job.scheduled_date) {
        const color = job.assigned_user?.color || statusColors[job.status] || '#3B82F6'
        const start = job.scheduled_time_start
          ? `${job.scheduled_date}T${job.scheduled_time_start}`
          : job.scheduled_date
        const end = job.scheduled_time_end
          ? `${job.scheduled_date}T${job.scheduled_time_end}`
          : undefined

        planned.push({
          id: job.id,
          title: job.title,
          start,
          end,
          backgroundColor: color + '20',
          borderColor: color,
          textColor: '#F0F0F5',
          extendedProps: {
            status: job.status,
            priority: job.priority,
            customerName: job.customer?.name,
            assignedUser: job.assigned_user?.full_name,
            assignedColor: job.assigned_user?.color,
          },
        })
      } else if (job.status === 'offen') {
        unplannedJobs.push(job as Job)
      }
    })

    // Load absences
    const { data: absences } = await supabase
      .from('absences')
      .select('*, user:users(full_name, color)')
      .eq('approved', true)

    absences?.forEach((a: any) => {
      planned.push({
        id: `absence-${a.id}`,
        title: `${a.user?.full_name} — ${a.absence_type.charAt(0).toUpperCase() + a.absence_type.slice(1)}`,
        start: a.date_start,
        end: a.date_end,
        backgroundColor: '#4A4A6A20',
        borderColor: '#4A4A6A',
        textColor: '#8B8BA7',
        extendedProps: {
          status: 'absence',
          priority: 'normal',
        },
      })
    })

    setEvents(planned)
    setUnplanned(unplannedJobs)
  }

  useEffect(() => {
    loadEvents()
  }, [])

  const handleEventDrop = async (info: any) => {
    const supabase = createClient()
    const newDate = info.event.start.toISOString().split('T')[0]
    const newTimeStart = info.event.start.toTimeString().slice(0, 8)
    const newTimeEnd = info.event.end ? info.event.end.toTimeString().slice(0, 8) : null

    await supabase.from('jobs').update({
      scheduled_date: newDate,
      scheduled_time_start: newTimeStart,
      scheduled_time_end: newTimeEnd,
    }).eq('id', info.event.id)
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <div className="flex-1 min-w-0">
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'timeGridWeek,dayGridMonth,listWeek',
          }}
          locale="de"
          firstDay={1}
          allDaySlot={true}
          slotMinTime="06:00:00"
          slotMaxTime="20:00:00"
          events={events}
          editable={true}
          droppable={true}
          eventDrop={handleEventDrop}
          eventResize={handleEventDrop}
          height="auto"
          eventDisplay="block"
          nowIndicator={true}
          buttonText={{
            today: 'Heute',
            week: 'Woche',
            month: 'Monat',
            list: 'Liste',
          }}
        />
      </div>

      {/* Unplanned Jobs Sidebar */}
      {unplanned.length > 0 && (
        <div className="lg:w-72 flex-shrink-0">
          <h3 className="font-syne text-sm font-bold text-text-primary mb-3">
            Unverplant ({unplanned.length})
          </h3>
          <div className="space-y-2">
            {unplanned.map((job) => (
              <div
                key={job.id}
                className="p-3 bg-elevated border border-border rounded-lg cursor-grab text-sm"
              >
                <p className="font-medium text-text-primary truncate">{job.title}</p>
                <p className="text-xs text-text-muted truncate">{job.customer?.name || 'Kein Kunde'}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
