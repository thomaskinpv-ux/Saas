'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import { Plus, Trash2, Package, Save } from 'lucide-react'
import { formatCurrency } from '@/lib/utils/formatters'

interface Material {
  id: string
  name: string
  quantity: number
  unit: string
  unit_price: number | null
  article_number: string | null
}

interface MaterialListProps {
  jobId: string
  orgId: string
  materials: Material[]
  onMaterialsChange: () => void
}

export default function MaterialList({ jobId, orgId, materials, onMaterialsChange }: MaterialListProps) {
  const [adding, setAdding] = useState(false)
  const [newMat, setNewMat] = useState({ name: '', quantity: '1', unit: 'Stk', unit_price: '', article_number: '' })

  const handleAdd = async () => {
    if (!newMat.name.trim()) return
    const supabase = createClient()

    await supabase.from('job_materials').insert({
      job_id: jobId,
      org_id: orgId,
      name: newMat.name,
      quantity: parseFloat(newMat.quantity) || 1,
      unit: newMat.unit,
      unit_price: newMat.unit_price ? parseFloat(newMat.unit_price) : null,
      article_number: newMat.article_number || null,
    })

    setNewMat({ name: '', quantity: '1', unit: 'Stk', unit_price: '', article_number: '' })
    setAdding(false)
    onMaterialsChange()
  }

  const handleDelete = async (id: string) => {
    const supabase = createClient()
    await supabase.from('job_materials').delete().eq('id', id)
    onMaterialsChange()
  }

  const total = materials.reduce((sum, m) => sum + (m.unit_price || 0) * m.quantity, 0)

  return (
    <div>
      <h3 className="font-syne text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
        <Package size={20} />
        Material
      </h3>

      {materials.length > 0 && (
        <div className="bg-elevated rounded-lg border border-border overflow-hidden mb-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-text-muted">
                <th className="text-left px-3 py-2">Material</th>
                <th className="text-right px-3 py-2 w-20">Menge</th>
                <th className="text-right px-3 py-2 w-24 hidden sm:table-cell">Preis</th>
                <th className="text-right px-3 py-2 w-24 hidden sm:table-cell">Gesamt</th>
                <th className="w-10"></th>
              </tr>
            </thead>
            <tbody>
              {materials.map((m) => (
                <tr key={m.id} className="border-b border-border last:border-0">
                  <td className="px-3 py-2 text-text-primary">
                    {m.name}
                    {m.article_number && (
                      <span className="text-text-muted text-xs ml-1">({m.article_number})</span>
                    )}
                  </td>
                  <td className="text-right px-3 py-2 text-text-secondary">
                    {m.quantity} {m.unit}
                  </td>
                  <td className="text-right px-3 py-2 text-text-secondary hidden sm:table-cell">
                    {m.unit_price ? formatCurrency(m.unit_price) : '—'}
                  </td>
                  <td className="text-right px-3 py-2 text-text-primary hidden sm:table-cell">
                    {m.unit_price ? formatCurrency(m.unit_price * m.quantity) : '—'}
                  </td>
                  <td className="px-2 py-2">
                    <button
                      onClick={() => handleDelete(m.id)}
                      className="p-1 text-text-muted hover:text-accent-danger transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            {total > 0 && (
              <tfoot>
                <tr className="border-t border-border">
                  <td colSpan={3} className="px-3 py-2 text-right font-medium text-text-secondary hidden sm:table-cell">Gesamt:</td>
                  <td className="px-3 py-2 text-right font-bold text-text-primary hidden sm:table-cell">
                    {formatCurrency(total)}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}

      {adding ? (
        <div className="bg-elevated rounded-lg border border-border p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input
              className="col-span-2 px-3 py-2 rounded-lg bg-base border border-border text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
              placeholder="Materialname *"
              value={newMat.name}
              onChange={(e) => setNewMat(p => ({ ...p, name: e.target.value }))}
              autoFocus
            />
            <input
              className="px-3 py-2 rounded-lg bg-base border border-border text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
              placeholder="Menge"
              type="number"
              step="0.01"
              value={newMat.quantity}
              onChange={(e) => setNewMat(p => ({ ...p, quantity: e.target.value }))}
            />
            <select
              className="px-3 py-2 rounded-lg bg-base border border-border text-text-primary text-sm"
              value={newMat.unit}
              onChange={(e) => setNewMat(p => ({ ...p, unit: e.target.value }))}
            >
              <option value="Stk">Stk</option>
              <option value="m">m</option>
              <option value="m²">m²</option>
              <option value="l">l</option>
              <option value="kg">kg</option>
              <option value="Paar">Paar</option>
              <option value="Set">Set</option>
            </select>
            <input
              className="px-3 py-2 rounded-lg bg-base border border-border text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
              placeholder="Einzelpreis (EUR)"
              type="number"
              step="0.01"
              value={newMat.unit_price}
              onChange={(e) => setNewMat(p => ({ ...p, unit_price: e.target.value }))}
            />
            <input
              className="px-3 py-2 rounded-lg bg-base border border-border text-text-primary text-sm placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
              placeholder="Art.-Nr."
              value={newMat.article_number}
              onChange={(e) => setNewMat(p => ({ ...p, article_number: e.target.value }))}
            />
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={handleAdd}>
              <Save size={14} />
              Speichern
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setAdding(false)}>
              Abbrechen
            </Button>
          </div>
        </div>
      ) : (
        <Button variant="secondary" size="sm" onClick={() => setAdding(true)}>
          <Plus size={16} />
          Material hinzufügen
        </Button>
      )}
    </div>
  )
}
