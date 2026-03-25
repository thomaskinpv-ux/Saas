'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'

export interface Job {
  id: string
  created_at: string
  org_id: string
  customer_id: string | null
  assigned_user_id: string | null
  title: string
  description: string | null
  status: 'offen' | 'in_bearbeitung' | 'abgeschlossen' | 'storniert'
  priority: 'normal' | 'hoch' | 'notfall'
  scheduled_date: string | null
  scheduled_time_start: string | null
  scheduled_time_end: string | null
  address: string | null
  city: string | null
  zip: string | null
  internal_notes: string | null
  completed_at: string | null
  signature_obtained: boolean
  deleted_at: string | null
  // Joined fields
  customer?: { name: string; company: string | null }
  assigned_user?: { full_name: string; color: string }
}

interface UseJobsOptions {
  status?: string
  assignedUserId?: string
  date?: string
  search?: string
}

export function useJobs(options: UseJobsOptions = {}) {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)

  const fetchJobs = useCallback(async () => {
    const supabase = createClient()
    let query = supabase
      .from('jobs')
      .select('*, customer:customers(name, company), assigned_user:users!jobs_assigned_user_id_fkey(full_name, color)')
      .is('deleted_at', null)
      .order('scheduled_date', { ascending: true })

    if (options.status) query = query.eq('status', options.status)
    if (options.assignedUserId) query = query.eq('assigned_user_id', options.assignedUserId)
    if (options.date) query = query.eq('scheduled_date', options.date)
    if (options.search) query = query.or(`title.ilike.%${options.search}%,description.ilike.%${options.search}%`)

    const { data, error } = await query

    if (error) {
      console.error('Error fetching jobs:', error)
    } else {
      setJobs((data || []) as Job[])
    }
    setLoading(false)
  }, [options.status, options.assignedUserId, options.date, options.search])

  useEffect(() => {
    fetchJobs()
  }, [fetchJobs])

  const updateJobStatus = async (jobId: string, status: Job['status']) => {
    const supabase = createClient()
    const updates: Record<string, unknown> = { status }
    if (status === 'abgeschlossen') updates.completed_at = new Date().toISOString()

    const { error } = await supabase
      .from('jobs')
      .update(updates)
      .eq('id', jobId)

    if (!error) await fetchJobs()
    return { error }
  }

  const updateJob = async (jobId: string, updates: Partial<Job>) => {
    const supabase = createClient()
    const { error } = await supabase
      .from('jobs')
      .update(updates)
      .eq('id', jobId)

    if (!error) await fetchJobs()
    return { error }
  }

  return { jobs, loading, fetchJobs, updateJobStatus, updateJob }
}
