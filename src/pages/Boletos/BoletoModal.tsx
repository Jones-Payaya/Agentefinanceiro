import { useState, useEffect } from 'react'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { createBoleto } from '../../services/boletos'
import { toast } from '../../components/ui/Toast'
import type { BoletoType, Recurrence } from '../../types'

interface BoletoModalProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
}

const TYPES: Array<{ value: BoletoType; label: string; emoji: string }> = [
  { value: 'utility', label: 'Energia/Água', emoji: '⚡' },
  { value: 'internet', label: 'Internet', emoji: '🌐' },
  { value: 'rent', label: 'Aluguel', emoji: '🏠' },
  { value: 'subscription', label: 'Assinatura', emoji: '📺' },
  { value: 'health', label: 'Saúde', emoji: '💊' },
  { value: 'other', label: 'Outro', emoji: '📄' },
]

export function BoletoModal({ open, onClose, onSaved }: BoletoModalProps) {
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [type, setType] = useState<BoletoType>('other')
  const [recurrence, setRecurrence] = useState<Recurrence>('once')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      setName('')
      setAmount('')
      setDueDate('')
      setType('other')
      setRecurrence('once')
      setNotes('')
    }
  }, [open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const numAmount = parseFloat(amount.replace(',', '.'))
    if (!name || isNaN(numAmount) || numAmount <= 0 || !dueDate) return

    setLoading(true)
    try {
      await createBoleto({
        name,
        amount: numAmount,
        due_date: dueDate,
        type,
        recurrence,
        notes: notes || undefined,
      })
      toast('Boleto criado!', 'success')
      onSaved()
      onClose()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro ao salvar', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Novo boleto">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <Input
          label="Nome"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex: Conta de luz"
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Valor (R$)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0,00"
            inputMode="decimal"
            required
          />
          <Input
            label="Vencimento"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Tipo</label>
          <div className="flex flex-wrap gap-1.5">
            {TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setType(t.value)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  type === t.value
                    ? 'bg-brand-500 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {t.emoji} {t.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Recorrência</label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setRecurrence('once')}
              className={`flex-1 rounded-xl py-2 text-sm font-semibold transition ${
                recurrence === 'once' ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-500'
              }`}
            >
              Única
            </button>
            <button
              type="button"
              onClick={() => setRecurrence('monthly')}
              className={`flex-1 rounded-xl py-2 text-sm font-semibold transition ${
                recurrence === 'monthly' ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-500'
              }`}
            >
              Mensal
            </button>
          </div>
        </div>

        <Input
          label="Observações (opcional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Anotação adicional"
        />

        <Button type="submit" loading={loading} className="mt-2 w-full">
          Criar boleto
        </Button>
      </form>
    </Modal>
  )
}
