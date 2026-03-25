'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import { Camera, X, Image } from 'lucide-react'

interface Photo {
  id: string
  storage_path: string
  photo_type: string
  caption: string | null
  url?: string
}

interface PhotoUploadProps {
  jobId: string
  orgId: string
  photos: Photo[]
  onPhotosChange: () => void
}

const photoTypes = [
  { value: 'vorher', label: 'Vorher' },
  { value: 'nachher', label: 'Nachher' },
  { value: 'allgemein', label: 'Allgemein' },
  { value: 'material', label: 'Material' },
]

export default function PhotoUpload({ jobId, orgId, photos, onPhotosChange }: PhotoUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [selectedType, setSelectedType] = useState('allgemein')
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({})
  const fileRef = useRef<HTMLInputElement>(null)

  const loadPhotoUrl = async (photo: Photo) => {
    if (photoUrls[photo.id]) return
    const supabase = createClient()
    const { data } = await supabase.storage
      .from('job-photos')
      .createSignedUrl(photo.storage_path, 3600)
    if (data?.signedUrl) {
      setPhotoUrls(prev => ({ ...prev, [photo.id]: data.signedUrl }))
    }
  }

  // Load URLs for existing photos
  useState(() => {
    photos.forEach(loadPhotoUrl)
  })

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const supabase = createClient()

    const ext = file.name.split('.').pop()
    const path = `${orgId}/${jobId}/${Date.now()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('job-photos')
      .upload(path, file)

    if (uploadError) {
      alert('Upload fehlgeschlagen: ' + uploadError.message)
      setUploading(false)
      return
    }

    const { error: dbError } = await supabase
      .from('job_photos')
      .insert({
        job_id: jobId,
        org_id: orgId,
        storage_path: path,
        photo_type: selectedType,
      })

    if (dbError) {
      alert('Fehler: ' + dbError.message)
    }

    setUploading(false)
    onPhotosChange()
    if (fileRef.current) fileRef.current.value = ''
  }

  const deletePhoto = async (photo: Photo) => {
    const supabase = createClient()
    await supabase.storage.from('job-photos').remove([photo.storage_path])
    await supabase.from('job_photos').delete().eq('id', photo.id)
    onPhotosChange()
  }

  return (
    <div>
      <h3 className="font-syne text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
        <Camera size={20} />
        Fotos
      </h3>

      {/* Upload Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <select
          className="px-3 py-2 rounded-lg bg-elevated border border-border text-text-primary text-sm"
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
        >
          {photoTypes.map(t => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleUpload}
          className="hidden"
        />

        <Button
          variant="secondary"
          size="sm"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
        >
          <Camera size={16} />
          {uploading ? 'Wird hochgeladen...' : 'Foto aufnehmen'}
        </Button>
      </div>

      {/* Photo Grid */}
      {photos.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {photos.map((photo) => (
            <div key={photo.id} className="relative group rounded-lg overflow-hidden bg-elevated border border-border aspect-square">
              {photoUrls[photo.id] ? (
                <img
                  src={photoUrls[photo.id]}
                  alt={photo.caption || 'Foto'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-text-muted">
                  <Image size={24} />
                </div>
              )}
              <div className="absolute top-2 left-2">
                <Badge variant="default">{photo.photo_type}</Badge>
              </div>
              <button
                onClick={() => deletePhoto(photo)}
                className="absolute top-2 right-2 p-1 bg-black/60 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 border border-dashed border-border rounded-lg">
          <Image size={32} className="mx-auto text-text-muted mb-2" />
          <p className="text-sm text-text-muted">Noch keine Fotos</p>
        </div>
      )}
    </div>
  )
}
