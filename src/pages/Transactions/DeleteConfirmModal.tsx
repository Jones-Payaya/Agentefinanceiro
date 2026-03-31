import { useState } from 'react'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { deleteTransaction } from '../../services/transactions'
import { toast } from '../../components/ui/Toast'
import { fmtCurrency } from '../../utils/formatters'
import type { Transaction } from '../../types'

interface DeleteConfirmModalProps {
  open: boolean
  onClose: () => void
  onDeleted: () => void
  transaction: Transaction | null
}

export function DeleteConfirmModal({ open, onClose, onDeleted, transaction }: DeleteConfirmModalProps) {
  const [loading, setLoading] = useState(false)

  if (!transaction) return null

  const handleDelete = async () => {
    setLoading(true)
    try {
      await deleteTransaction(transaction.id)
      toast('Transação excluída', 'success')
      onDeleted()
      onClose()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro ao excluir', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Excluir transação">
      <div className="text-center">
        <p className="text-sm text-gray-600">
          Tem certeza que deseja excluir{' '}
          <strong className="text-gray-900">{transaction.description}</strong>{' '}
          no valor de{' '}
          <strong className={transaction.type === 'expense' ? 'text-expense' : 'text-income'}>
            {fmtCurrency(Number(transaction.amount))}
          </strong>?
        </p>
        <div className="mt-4 flex gap-2">
          <Button variant="ghost" onClick={onClose} className="flex-1">
            Cancelar
          </Button>
          <Button variant="danger" onClick={handleDelete} loading={loading} className="flex-1">
            Excluir
          </Button>
        </div>
      </div>
    </Modal>
  )
}
