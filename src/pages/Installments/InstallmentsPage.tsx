import { useState, useEffect, useCallback } from 'react'
import { getInstallments, registerPayment, deleteInstallment } from '../../services/installments'
import { createTransaction } from '../../services/transactions'
import { CATEGORY_CONFIG } from '../../utils/categoryRules'
import { fmtCurrency } from '../../utils/formatters'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { Spinner } from '../../components/ui/Spinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { Modal } from '../../components/ui/Modal'
import { toast } from '../../components/ui/Toast'
import { InstallmentModal } from './InstallmentModal'
import type { Installment, Category } from '../../types'

type FilterStatus = 'active' | 'paid' | ''

const statusBadge = {
  active: { variant: 'warning' as const, label: 'Ativa' },
  paid: { variant: 'success' as const, label: 'Quitada' },
  late: { variant: 'danger' as const, label: 'Atrasada' },
}

export function InstallmentsPage() {
  const [installments, setInstallments] = useState<Installment[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<FilterStatus>('active')
  const [modalOpen, setModalOpen] = useState(false)
  const [detailInst, setDetailInst] = useState<Installment | null>(null)
  const [payingId, setPayingId] = useState<string | null>(null)
  const [deletingInst, setDeletingInst] = useState<Installment | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getInstallments(filter || undefined)
      setInstallments(data)
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => { fetchData() }, [fetchData])

  const handlePayment = async (inst: Installment) => {
    setPayingId(inst.id)
    try {
      await registerPayment(inst.id)
      await createTransaction({
        description: `Parcela ${inst.paid_installments + 1}/${inst.total_installments} - ${inst.description}`,
        amount: Number(inst.installment_amount),
        type: 'expense',
        category: (inst.category as Category) || 'shopping',
        source: inst.store || undefined,
        date: new Date().toISOString().split('T')[0],
        created_via: 'manual',
      })
      toast('Pagamento registrado!', 'success')
      setDetailInst(null)
      fetchData()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro ao registrar', 'error')
    } finally {
      setPayingId(null)
    }
  }

  const handleDelete = async () => {
    if (!deletingInst) return
    setDeleteLoading(true)
    try {
      await deleteInstallment(deletingInst.id)
      toast('Parcela excluída', 'success')
      setDeletingInst(null)
      setDetailInst(null)
      fetchData()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro ao excluir', 'error')
    } finally {
      setDeleteLoading(false)
    }
  }

  const filters: Array<{ value: FilterStatus; label: string }> = [
    { value: 'active', label: 'Ativas' },
    { value: 'paid', label: 'Pagas' },
    { value: '', label: 'Todas' },
  ]

  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4">
        <h1 className="text-lg font-bold text-gray-900">Parcelas</h1>
        <Button size="sm" onClick={() => setModalOpen(true)}>+ Nova</Button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 px-4">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              filter === f.value ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-500'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-12"><Spinner /></div>
      ) : installments.length === 0 ? (
        <EmptyState
          icon="🧾"
          title="Nenhuma parcela"
          description="Adicione compras parceladas para acompanhar"
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 px-4">
          {installments.map((inst) => {
            const cat = CATEGORY_CONFIG[inst.category as Category]
            const badge = statusBadge[inst.status]
            return (
              <Card
                key={inst.id}
                padding="sm"
                className="cursor-pointer active:bg-gray-50"
                onClick={() => setDetailInst(inst)}
              >
                <div className="mb-2 flex items-start justify-between">
                  <span className="text-lg">{cat?.emoji ?? '📦'}</span>
                  <Badge variant={badge.variant}>{badge.label}</Badge>
                </div>
                <p className="truncate text-sm font-semibold text-gray-800">
                  {inst.description}
                </p>
                {inst.store && (
                  <p className="truncate text-[11px] text-neutral">{inst.store}</p>
                )}
                <div className="mt-2">
                  <ProgressBar value={inst.paid_installments} max={inst.total_installments} />
                  <div className="mt-1 flex items-center justify-between text-[11px] text-neutral">
                    <span>{inst.paid_installments}/{inst.total_installments}</span>
                    <span>dia {inst.due_day}</span>
                  </div>
                </div>
                <p className="mt-1 text-sm font-bold text-gray-800">
                  {fmtCurrency(Number(inst.installment_amount))}<span className="text-[11px] font-normal text-neutral">/mês</span>
                </p>
              </Card>
            )
          })}
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        open={!!detailInst}
        onClose={() => setDetailInst(null)}
        title={detailInst?.description ?? ''}
      >
        {detailInst && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5 text-sm">
              {detailInst.store && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Loja</span>
                  <span className="text-gray-800">{detailInst.store}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Valor total</span>
                <span className="font-bold text-gray-800">{fmtCurrency(Number(detailInst.total_amount))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Parcela</span>
                <span className="text-gray-800">
                  {fmtCurrency(Number(detailInst.installment_amount))} x {detailInst.total_installments}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Progresso</span>
                <span className="text-gray-800">{detailInst.paid_installments}/{detailInst.total_installments} pagas</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Restante</span>
                <span className="font-bold text-expense">{fmtCurrency(Number(detailInst.remaining_amount))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Vencimento</span>
                <span className="text-gray-800">Todo dia {detailInst.due_day}</span>
              </div>
            </div>

            <ProgressBar value={detailInst.paid_installments} max={detailInst.total_installments} className="h-3" />

            <div className="flex gap-2">
              {detailInst.status !== 'paid' && (
                <Button
                  onClick={() => handlePayment(detailInst)}
                  loading={payingId === detailInst.id}
                  className="flex-1"
                >
                  Registrar pagamento
                </Button>
              )}
              <Button
                variant="danger"
                size="sm"
                onClick={() => setDeletingInst(detailInst)}
              >
                Excluir
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Modal */}
      <Modal
        open={!!deletingInst}
        onClose={() => setDeletingInst(null)}
        title="Excluir parcela"
      >
        <p className="mb-4 text-sm text-gray-600">
          Tem certeza que deseja excluir <strong>{deletingInst?.description}</strong>?
        </p>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => setDeletingInst(null)} className="flex-1">
            Cancelar
          </Button>
          <Button variant="danger" onClick={handleDelete} loading={deleteLoading} className="flex-1">
            Excluir
          </Button>
        </div>
      </Modal>

      {/* Create Modal */}
      <InstallmentModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={fetchData}
      />
    </div>
  )
}
