import { useState, useEffect, useCallback } from 'react'
import { getBoletos, markBoletoPaid, createBoleto, deleteBoleto } from '../../services/boletos'
import { createTransaction } from '../../services/transactions'
import { fmtCurrency, fmtDate, daysUntil } from '../../utils/formatters'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Spinner } from '../../components/ui/Spinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { Modal } from '../../components/ui/Modal'
import { toast } from '../../components/ui/Toast'
import { BoletoModal } from './BoletoModal'
import type { Boleto } from '../../types'

function statusInfo(boleto: Boleto) {
  if (boleto.status === 'paid') return { variant: 'success' as const, label: 'Pago', color: 'border-l-income' }
  const days = daysUntil(boleto.due_date)
  if (days < 0) return { variant: 'danger' as const, label: `Vencido há ${Math.abs(days)}d`, color: 'border-l-expense' }
  if (days === 0) return { variant: 'warning' as const, label: 'Vence hoje', color: 'border-l-warning' }
  if (days <= 3) return { variant: 'warning' as const, label: `Vence em ${days}d`, color: 'border-l-warning' }
  return { variant: 'neutral' as const, label: `Em ${days} dias`, color: 'border-l-gray-300' }
}

export function BoletosPage() {
  const [boletos, setBoletos] = useState<Boleto[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [payingId, setPayingId] = useState<string | null>(null)
  const [deletingBoleto, setDeletingBoleto] = useState<Boleto | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [recurringPrompt, setRecurringPrompt] = useState<Boleto | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getBoletos()
      // Sort: overdue first, then by due_date ascending, paid last
      data.sort((a, b) => {
        if (a.status === 'paid' && b.status !== 'paid') return 1
        if (a.status !== 'paid' && b.status === 'paid') return -1
        const daysA = daysUntil(a.due_date)
        const daysB = daysUntil(b.due_date)
        return daysA - daysB
      })
      setBoletos(data)
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const handlePay = async (boleto: Boleto) => {
    setPayingId(boleto.id)
    try {
      await markBoletoPaid(boleto.id)
      await createTransaction({
        description: boleto.name,
        amount: Number(boleto.amount),
        type: 'expense',
        category: 'utilities',
        date: new Date().toISOString().split('T')[0],
        created_via: 'manual',
      })
      toast('Boleto pago!', 'success')

      if (boleto.recurrence === 'monthly') {
        setRecurringPrompt(boleto)
      }

      fetchData()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro ao pagar', 'error')
    } finally {
      setPayingId(null)
    }
  }

  const handleGenerateNext = async (boleto: Boleto) => {
    try {
      const currentDue = new Date(boleto.due_date + 'T00:00:00')
      currentDue.setMonth(currentDue.getMonth() + 1)
      const nextDue = currentDue.toISOString().split('T')[0]

      await createBoleto({
        name: boleto.name,
        amount: Number(boleto.amount),
        due_date: nextDue,
        type: boleto.type,
        recurrence: 'monthly',
        notes: boleto.notes || undefined,
      })
      toast('Próximo mês gerado!', 'success')
      setRecurringPrompt(null)
      fetchData()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro ao gerar', 'error')
    }
  }

  const handleDelete = async () => {
    if (!deletingBoleto) return
    setDeleteLoading(true)
    try {
      await deleteBoleto(deletingBoleto.id)
      toast('Boleto excluído', 'success')
      setDeletingBoleto(null)
      fetchData()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro ao excluir', 'error')
    } finally {
      setDeleteLoading(false)
    }
  }

  // Summary counts
  const overdue = boletos.filter((b) => b.status !== 'paid' && daysUntil(b.due_date) < 0).length
  const dueSoon = boletos.filter((b) => {
    if (b.status === 'paid') return false
    const d = daysUntil(b.due_date)
    return d >= 0 && d <= 7
  }).length
  const paidThisMonth = boletos.filter((b) => {
    if (b.status !== 'paid' || !b.paid_at) return false
    const now = new Date()
    const paid = new Date(b.paid_at)
    return paid.getMonth() === now.getMonth() && paid.getFullYear() === now.getFullYear()
  }).length
  const totalOpen = boletos
    .filter((b) => b.status !== 'paid')
    .reduce((s, b) => s + Number(b.amount), 0)

  const summaryCards = [
    { label: 'Vencidos', value: String(overdue), color: 'text-expense', emoji: '🔴' },
    { label: 'Vence em 7d', value: String(dueSoon), color: 'text-warning', emoji: '🟡' },
    { label: 'Pagos no mês', value: String(paidThisMonth), color: 'text-income', emoji: '🟢' },
    { label: 'Em aberto', value: fmtCurrency(totalOpen), color: 'text-gray-800', emoji: '📋' },
  ]

  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4">
        <h1 className="text-lg font-bold text-gray-900">Boletos</h1>
        <Button size="sm" onClick={() => setModalOpen(true)}>+ Novo</Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-2 px-4">
        {summaryCards.map((c) => (
          <Card key={c.label} padding="sm" className="text-center">
            <p className="text-xs">{c.emoji}</p>
            <p className={`text-sm font-bold ${c.color}`}>{c.value}</p>
            <p className="text-[10px] text-neutral">{c.label}</p>
          </Card>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-12"><Spinner /></div>
      ) : boletos.length === 0 ? (
        <EmptyState
          icon="📄"
          title="Nenhum boleto"
          description="Adicione contas e boletos para acompanhar"
        />
      ) : (
        <div className="flex flex-col gap-2 px-4">
          {boletos.map((b) => {
            const info = statusInfo(b)
            const isPaid = b.status === 'paid'

            return (
              <Card
                key={b.id}
                padding="sm"
                className={`border-l-4 ${info.color} ${isPaid ? 'opacity-60' : ''}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-gray-800">{b.name}</p>
                      <Badge variant={info.variant}>{info.label}</Badge>
                    </div>
                    <p className="mt-0.5 text-[11px] text-neutral">
                      Vencimento: {fmtDate(b.due_date)}
                      {b.recurrence === 'monthly' && ' · Mensal'}
                    </p>
                  </div>
                  <p className={`text-sm font-bold ${isPaid ? 'text-neutral line-through' : 'text-gray-800'}`}>
                    {fmtCurrency(Number(b.amount))}
                  </p>
                </div>

                {!isPaid && (
                  <div className="mt-2 flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => handlePay(b)}
                      loading={payingId === b.id}
                      className="flex-1"
                    >
                      Pagar
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeletingBoleto(b)}
                    >
                      Excluir
                    </Button>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}

      {/* Create Modal */}
      <BoletoModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={fetchData}
      />

      {/* Delete Modal */}
      <Modal
        open={!!deletingBoleto}
        onClose={() => setDeletingBoleto(null)}
        title="Excluir boleto"
      >
        <p className="mb-4 text-sm text-gray-600">
          Tem certeza que deseja excluir <strong>{deletingBoleto?.name}</strong>?
        </p>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => setDeletingBoleto(null)} className="flex-1">
            Cancelar
          </Button>
          <Button variant="danger" onClick={handleDelete} loading={deleteLoading} className="flex-1">
            Excluir
          </Button>
        </div>
      </Modal>

      {/* Recurring prompt */}
      <Modal
        open={!!recurringPrompt}
        onClose={() => setRecurringPrompt(null)}
        title="Gerar próximo mês?"
      >
        <p className="mb-4 text-sm text-gray-600">
          <strong>{recurringPrompt?.name}</strong> é uma conta mensal. Deseja gerar automaticamente o boleto do próximo mês?
        </p>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => setRecurringPrompt(null)} className="flex-1">
            Não
          </Button>
          <Button onClick={() => recurringPrompt && handleGenerateNext(recurringPrompt)} className="flex-1">
            Sim, gerar
          </Button>
        </div>
      </Modal>
    </div>
  )
}
