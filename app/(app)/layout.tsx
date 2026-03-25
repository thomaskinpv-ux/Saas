'use client'

import dynamic from 'next/dynamic'
import Sidebar from '@/components/layout/Sidebar'
import TopBar from '@/components/layout/TopBar'
import BottomNav from '@/components/layout/BottomNav'

const ThreeBackground = dynamic(() => import('@/components/three/ThreeBackground'), {
  ssr: false,
})

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-base">
      <ThreeBackground />
      <Sidebar />
      <div className="md:ml-64 relative z-10">
        <TopBar />
        <main className="p-4 md:p-6 pb-20 md:pb-6">
          {children}
        </main>
      </div>
      <BottomNav />
    </div>
  )
}
