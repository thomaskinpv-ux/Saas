'use client'

import { useRef, useState } from 'react'
import SignatureCanvas from 'react-signature-canvas'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { PenTool, RotateCcw, Check } from 'lucide-react'

interface SignaturePadProps {
  jobId: string
  orgId: string
  existingSignature?: {
    customer_name: string
    signature_data: string
    signed_at: string
  } | null
  onSigned: () => void
}

export default function SignaturePadComponent({ jobId, orgId, existingSignature, onSigned }: SignaturePadProps) {
  const sigRef = useRef<SignatureCanvas>(null)
  const [customerName, setCustomerName] = useState(existingSignature?.customer_name || '')
  const [saving, setSaving] = useState(false)
  const [signed, setSigned] = useState(!!existingSignature)

  const handleClear = () => {
    sigRef.current?.clear()
  }

  const handleSave = async () => {
    if (!sigRef.current || sigRef.current.isEmpty()) {
      alert('Bitte unterschreiben Sie zuerst.')
      return
    }
    if (!customerName.trim()) {
      alert('Bitte Kundennamen eingeben.')
      return
    }

    setSaving(true)
    const supabase = createClient()
    const signatureData = sigRef.current.toDataURL()

    const { error } = await supabase.from('job_signatures').insert({
      job_id: jobId,
      org_id: orgId,
      customer_name: customerName,
      signature_data: signatureData,
    })

    if (error) {
      alert('Fehler: ' + error.message)
      setSaving(false)
      return
    }

    // Mark job as signature obtained
    await supabase.from('jobs').update({ signature_obtained: true }).eq('id', jobId)

    setSigned(true)
    setSaving(false)
    onSigned()
  }

  return (
    <div>
      <h3 className="font-syne text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
        <PenTool size={20} />
        Kundenunterschrift
      </h3>

      {signed && existingSignature ? (
        <div className="bg-elevated rounded-lg p-4 border border-border">
          <p className="text-sm text-accent-success flex items-center gap-2 mb-2">
            <Check size={16} />
            Unterschrieben von {existingSignature.customer_name}
          </p>
          <img
            src={existingSignature.signature_data}
            alt="Unterschrift"
            className="max-h-32 bg-white rounded"
          />
        </div>
      ) : (
        <div className="space-y-4">
          <Input
            label="Name des Kunden"
            placeholder="Max Mustermann"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />

          <div className="border border-border rounded-lg overflow-hidden">
            <SignatureCanvas
              ref={sigRef}
              canvasProps={{
                className: 'w-full',
                style: {
                  width: '100%',
                  height: '200px',
                  backgroundColor: '#ffffff',
                },
              }}
              penColor="#000000"
            />
          </div>

          <div className="flex gap-3">
            <Button variant="ghost" onClick={handleClear} size="sm">
              <RotateCcw size={16} />
              Löschen
            </Button>
            <Button onClick={handleSave} disabled={saving} size="sm">
              <Check size={16} />
              {saving ? 'Wird gespeichert...' : 'Unterschrift bestätigen'}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
