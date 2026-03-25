'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/lib/hooks/useUser'
import Button from '@/components/ui/Button'
import PhotoUpload from '@/components/arbeitszettel/PhotoUpload'
import MaterialList from '@/components/arbeitszettel/MaterialList'
import { ArrowLeft, MapPin, CheckCircle, FileDown, Save } from 'lucide-react'
import type { Job } from '@/lib/hooks/useJobs'

const SignaturePad = dynamic(() => import('@/components/arbeitszettel/SignaturePad'), { ssr: false })
const PDFTemplate = dynamic(() => import('@/components/arbeitszettel/PDFTemplate'), { ssr: false })

export default function ArbeitszettelPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useUser()
  const [job, setJob] = useState<any>(null)
  const [photos, setPhotos] = useState<any[]>([])
  const [materials, setMaterials] = useState<any[]>([])
  const [signature, setSignature] = useState<any>(null)
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [generating, setGenerating] = useState(false)
  const notesTimer = useRef<NodeJS.Timeout>(null)

  const loadData = useCallback(async () => {
    const supabase = createClient()
    const jobId = params.id as string

    const [jobResult, photosResult, materialsResult, sigResult] = await Promise.all([
      supabase
        .from('jobs')
        .select('*, customer:customers(name, company, address, city, zip, phone, email)')
        .eq('id', jobId)
        .single(),
      supabase.from('job_photos').select('*').eq('job_id', jobId).order('created_at'),
      supabase.from('job_materials').select('*').eq('job_id', jobId).order('created_at'),
      supabase.from('job_signatures').select('*').eq('job_id', jobId).order('created_at', { ascending: false }).limit(1),
    ])

    if (jobResult.data) {
      setJob(jobResult.data)
      setNotes(jobResult.data.internal_notes || '')
    }
    setPhotos(photosResult.data || [])
    setMaterials(materialsResult.data || [])
    setSignature(sigResult.data?.[0] || null)
    setLoading(false)
  }, [params.id])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Auto-save notes every 30s
  useEffect(() => {
    if (!job) return

    if (notesTimer.current) clearTimeout(notesTimer.current)
    notesTimer.current = setTimeout(async () => {
      const supabase = createClient()
      await supabase.from('jobs').update({ internal_notes: notes }).eq('id', job.id)
    }, 30000)

    return () => {
      if (notesTimer.current) clearTimeout(notesTimer.current)
    }
  }, [notes, job])

  const saveNotes = async () => {
    if (!job) return
    setSaving(true)
    const supabase = createClient()
    await supabase.from('jobs').update({ internal_notes: notes }).eq('id', job.id)
    setSaving(false)
  }

  const completeJob = async () => {
    if (!job) return
    const supabase = createClient()
    await supabase.from('jobs').update({
      status: 'abgeschlossen',
      completed_at: new Date().toISOString(),
      internal_notes: notes,
    }).eq('id', job.id)
    setJob({ ...job, status: 'abgeschlossen' })
  }

  const generatePDF = async () => {
    setGenerating(true)
    try {
      const { pdf } = await import('@react-pdf/renderer')
      const PDFTemplateModule = (await import('@/components/arbeitszettel/PDFTemplate')).default
      const blob = await pdf(
        <PDFTemplateModule
          job={job}
          customer={job?.customer}
          materials={materials}
          signature={signature}
        />
      ).toBlob()

      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `Arbeitszettel_${job?.title || 'Auftrag'}_${new Date().toISOString().split('T')[0]}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('PDF generation error:', err)
      alert('PDF-Erstellung fehlgeschlagen.')
    }
    setGenerating(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!job) return <div className="text-text-secondary text-center py-12">Auftrag nicht gefunden.</div>

  const fullAddress = [job.address, job.zip, job.city].filter(Boolean).join(', ')

  return (
    <div className="max-w-2xl mx-auto -mx-4 md:mx-auto">
      {/* Header */}
      <div className="bg-surface border-b border-border p-4 sticky top-0 z-20">
        <div className="flex items-center gap-3 mb-2">
          <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-elevated text-text-secondary">
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="font-syne text-lg font-bold text-text-primary truncate">{job.title}</h1>
            <p className="text-sm text-text-secondary truncate">
              {job.customer?.name || 'Kein Kunde'}
            </p>
          </div>
        </div>
        {fullAddress && (
          <a
            href={`https://maps.google.com/?q=${encodeURIComponent(fullAddress)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-accent-primary flex items-center gap-1 hover:underline ml-12"
          >
            <MapPin size={14} />
            {fullAddress}
          </a>
        )}
      </div>

      <div className="p-4 space-y-8">
        {/* Notes */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-syne text-lg font-bold text-text-primary">Notizen</h3>
            <Button variant="ghost" size="sm" onClick={saveNotes} disabled={saving}>
              <Save size={14} />
              {saving ? 'Speichert...' : 'Speichern'}
            </Button>
          </div>
          <textarea
            className="w-full px-4 py-3 rounded-lg bg-elevated border border-border text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary min-h-[120px] resize-y text-sm"
            placeholder="Notizen zum Auftrag..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <p className="text-xs text-text-muted mt-1">Auto-Save alle 30 Sekunden</p>
        </div>

        {/* Materials */}
        <MaterialList
          jobId={job.id}
          orgId={job.org_id}
          materials={materials}
          onMaterialsChange={loadData}
        />

        {/* Photos */}
        <PhotoUpload
          jobId={job.id}
          orgId={job.org_id}
          photos={photos}
          onPhotosChange={loadData}
        />

        {/* Signature */}
        <SignaturePad
          jobId={job.id}
          orgId={job.org_id}
          existingSignature={signature}
          onSigned={loadData}
        />

        {/* Actions */}
        <div className="space-y-3 pb-8">
          {job.status !== 'abgeschlossen' ? (
            <Button fullWidth size="lg" onClick={completeJob} className="bg-accent-success hover:bg-[#16a34a]">
              <CheckCircle size={20} />
              Auftrag abschließen
            </Button>
          ) : (
            <div className="text-center text-accent-success text-sm flex items-center justify-center gap-2 py-3">
              <CheckCircle size={18} />
              Auftrag abgeschlossen
            </div>
          )}
          <Button fullWidth size="lg" variant="secondary" onClick={generatePDF} disabled={generating}>
            <FileDown size={20} />
            {generating ? 'PDF wird erstellt...' : 'PDF erstellen & herunterladen'}
          </Button>
        </div>
      </div>
    </div>
  )
}
