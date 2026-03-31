import { useState, useEffect } from 'react'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { createTransaction, updateTransaction } from '../../services/transactions'
import { CATEGORY_CONFIG, EXPENSE_CATEGORIES, ALL_CATEGORIES } from '../../utils/categoryRules'
import { toast } from '../../components/ui/Toast'
import type { Category, TransactionType, Transaction } from '../../types'

interface TransactionModalProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
  editTransaction?: Transaction | null
}

export function TransactionModal({ open, onClose, onSaved, editTransaction }: TransactionModalProps) {
  const [type, setType] = useState<TransactionType>('expense')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<Category>('food')
  const [source, setSource] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  const isEditing = !!editTransaction

  useEffect(() => {
    if (editTransaction) {
      setType(editTransaction.type)
      setDescription(editTransaction.description)
      setAmount(String(editTransaction.amount))
      setCategory(editTransaction.category)
      setSource(editTransaction.source ?? '')
      setDate(editTransaction.date)
      setNotes(editTransaction.notes ?? '')
    } else {
      setType('expense')
      setDescription('')
      setAmount('')
      setCategory('food')
      setSource('')
      setDate(new Date().toISOString().split('T')[0])
      setNotes('')
    }
  }, [editTransaction, open])

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : ALL_CATEGORIES

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const numAmount = parseFloat(amount.replace(',', '.'))
    if (!description || isNaN(numAmount) || numAmount <= 0) return

    setLoading(true)
    try {
      const input = {
        description,
        amount: numAmount,
        type,
        category,
        source: source || undefined,
        date,
        notes: notes || undefined,
      }

      if (isEditing) {
        await updateTransaction(editTransaction.id, input)
        toast('Transação atualizada!', 'success')
      } else {
        await createTransaction({ ...input, created_via: 'manual' })
        toast('Transação criada!', 'success')
      }
      onSaved()
      onClose()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro ao salvar', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={isEditing ? 'Editar transação' : 'Nova transação'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => { setType('expense'); if (category === 'income') setCategory('food') }}
            className={`flex-1 rounded-xl py-2 text-sm font-semibold transition ${
              type === 'expense' ? 'bg-expense text-white' : 'bg-gray-100 text-gray-500'
            }`}
          >
            Despesa
          </button>
          <button
            type="button"
            onClick={() => { setType('income'); setCategory('income') }}
            className={`flex-1 rounded-xl py-2 text-sm font-semibold transition ${
              type === 'income' ? 'bg-income text-white' : 'bg-gray-100 text-gray-500'
            }`}
          >
            Receita
          </button>
        </div>

        <Input
          label="Descrição"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ex: Almoço no restaurante"
          required
        />

        <Input
          label="Valor (R$)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0,00"
          inputMode="decimal"
          required
        />

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Categoria</label>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => {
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

        <Input
          label="Fonte (opcional)"
          value={source}
          onChange={(e) => setSource(e.target.value)}
          placeholder="Ex: iFood, Uber"
        />

        <Input
          label="Data"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <Input
          label="Observações (opcional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Anotação adicional"
        />

        <Button type="submit" loading={loading} className="mt-2 w-full">
          {isEditing ? 'Salvar alterações' : 'Criar transação'}
        </Button>
      </form>
    </Modal>
  )
}
