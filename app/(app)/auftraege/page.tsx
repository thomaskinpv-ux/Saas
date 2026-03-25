'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useJobs } from '@/lib/hooks/useJobs'
import JobList from '@/components/jobs/JobList'
import JobKanban from '@/components/jobs/JobKanban'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import PageTransition, { PageTransitionItem } from '@/components/ui/PageTransition'
import { Plus, List, LayoutGrid, Search } from 'lucide-react'

export default function AuftraegePage() {
  const [view, setView] = useState<'list' | 'kanban'>('list')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const { jobs, loading, updateJobStatus } = useJobs({ search, status: statusFilter || undefined })
  const router = useRouter()

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <PageTransition>
      <PageTransitionItem>
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-syne text-2xl font-bold text-text-primary">Aufträge</h1>
          <div className="flex items-center gap-3">
            {/* View Toggle */}
            <div className="flex items-center bg-elevated rounded-lg border border-border p-0.5">
              <button
                onClick={() => setView('list')}
                className={`p-2 rounded-md transition-colors ${view === 'list' ? 'bg-accent-primary text-white' : 'text-text-muted hover:text-text-primary'}`}
              >
                <List size={16} />
              </button>
              <button
                onClick={() => setView('kanban')}
                className={`p-2 rounded-md transition-colors ${view === 'kanban' ? 'bg-accent-primary text-white' : 'text-text-muted hover:text-text-primary'}`}
              >
                <LayoutGrid size={16} />
              </button>
            </div>
            <Button onClick={() => router.push('/auftraege/neu')}>
              <Plus size={18} />
              <span className="hidden sm:inline">Neuer Auftrag</span>
            </Button>
          </div>
        </div>
      </PageTransitionItem>

      {/* Filters */}
      <PageTransitionItem>
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-elevated border border-border text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary transition-colors"
              placeholder="Aufträge suchen..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="px-4 py-2.5 rounded-lg bg-elevated border border-border text-text-primary focus:outline-none focus:border-accent-primary"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Alle Status</option>
            <option value="offen">Offen</option>
            <option value="in_bearbeitung">In Bearbeitung</option>
            <option value="abgeschlossen">Abgeschlossen</option>
            <option value="storniert">Storniert</option>
          </select>
        </div>
      </PageTransitionItem>

      <PageTransitionItem>
        {view === 'list' ? (
          <JobList jobs={jobs} />
        ) : (
          <JobKanban jobs={jobs} onStatusChange={updateJobStatus} />
        )}
      </PageTransitionItem>
    </PageTransition>
  )
}
