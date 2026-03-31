import { useState, useEffect } from 'react'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { createInstallment } from '../../services/installments'
import { CATEGORY_CONFIG, EXPENSE_CATEGORIES } from '../../utils/categoryRules'
import { fmtCurrency } from '../../utils/formatters'
import { toast } from '../../components/ui/Toast'
import type { Category } from '../../types'

interface InstallmentModalProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
}

export function InstallmentModal({ open, onClose, onSaved }: InstallmentModalProps) {
  const [description, setDescription] = useState('')
  const [store, setStore] = useState('')
  const [totalAmount, setTotalAmount] = useState('')
  const [totalInstallments, setTotalInstallments] = useState('')
  const [paidInstallments, setPaidInstallments] = useState('0')
  const [dueDay, setDueDay] = useState('')
  const [category, setCategory] = useState<Category>('shopping')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      setDescription('')
      setStore('')
      setTotalAmount('')
      setTotalInstallments('')
      setPaidInstallments('0')
      setDueDay('')
      setCategory('shopping')
    }
  }, [open])

  const numTotal = parseFloat(totalAmount.replace(',', '.')) || 0
  const numInstallments = parseInt(totalInstallments) || 0
  const installmentValue = numInstallments >= 2 ? numTotal / numInstallments : 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!description || numTotal <= 0 || numInstallments < 2 || !dueDay) return

    setLoading(true)
    try {
      await createInstallment({
        description,
        store: store || undefined,
        total_amount: numTotal,
        total_installments: numInstallments,
        paid_installments: parseInt(paidInstallments) || 0,
        due_day: parseInt(dueDay),
        category,
      })
      toast('Parcela criada!', 'success')
      onSaved()
      onClose()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro ao salvar', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Nova parcela">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <Input
          label="Descrição"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ex: Notebook Dell"
          required
        />

        <Input
          label="Loja (opcional)"
          value={store}
          onChange={(e) => setStore(e.target.value)}
          placeholder="Ex: Magazine Luiza"
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Valor total (R$)"
            value={totalAmount}
            onChange={(e) => setTotalAmount(e.target.value)}
            placeholder="0,00"
            inputMode="decimal"
            required
          />
          <Input
            label="Nº de parcelas"
            value={totalInstallments}
            onChange={(e) => setTotalInstallments(e.target.value)}
            placeholder="12"
            inputMode="numeric"
            required
          />
        </div>

        {/* Calculadora */}
        {installmentValue > 0 && (
          <div className="rounded-xl bg-brand-50 px-4 py-3 text-center">
            <p className="text-xs text-neutral">Valor por parcela</p>
            <p className="text-xl font-bold text-brand-600">
              {fmtCurrency(installmentValue)}
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Parcelas já pagas"
            value={paidInstallments}
            onChange={(e) => setPaidInstallments(e.target.value)}
            placeholder="0"
            inputMode="numeric"
          />
          <Input
            label="Dia de vencimento"
            value={dueDay}
            onChange={(e) => setDueDay(e.target.value)}
            placeholder="15"
            inputMode="numeric"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Categoria</label>
          <div className="flex flex-wrap gap-1.5">
            {EXPENSE_CATEGORIES.map((cat) => {
              const cfg = CATEGORY_CONFIG[cat]
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    category === cat ? 'ring-2 ring-brand-400 ring-offset-1' : ''
                  }`}
                  style={{ backgroundColor: cfg.bg, color: cfg.color }}
                >
                  {cfg.emoji} {cfg.label}
                </button>
              )
            })}
          </div>
        </div>

        <Button type="submit" loading={loading} className="mt-2 w-full">
          Criar parcela
        </Button>
      </form>
    </Modal>
  )
}
