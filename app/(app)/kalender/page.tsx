'use client'

import dynamic from 'next/dynamic'
import PageTransition, { PageTransitionItem } from '@/components/ui/PageTransition'
import { Calendar } from 'lucide-react'

const DispoKalender = dynamic(() => import('@/components/kalender/DispoKalender'), { ssr: false })

export default function KalenderPage() {
  return (
    <PageTransition>
      <PageTransitionItem>
        <div className="flex items-center gap-3 mb-6">
          <Calendar size={24} className="text-accent-primary" />
          <h1 className="font-syne text-2xl font-bold text-text-primary">Disposition</h1>
        </div>
      </PageTransitionItem>
      <PageTransitionItem>
        <DispoKalender />
      </PageTransitionItem>
    </PageTransition>
  )
}
