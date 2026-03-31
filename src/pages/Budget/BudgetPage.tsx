import { useState, useEffect, useCallback } from 'react'
import { getBudgetsByMonth, upsertBudget, deleteBudget } from '../../services/budgets'
import { getTransactionsByMonth } from '../../services/transactions'
import { useUIStore } from '../../store/uiStore'
import { MonthSelector } from '../../components/layout/MonthSelector'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { Spinner } from '../../components/ui/Spinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { CATEGORY_CONFIG, EXPENSE_CATEGORIES } from '../../utils/categoryRules'
import { fmtCurrency, fmtPercent } from '../../utils/formatters'
import { toast } from '../../components/ui/Toast'
import type { Budget, Category } from '../../types'

export function BudgetPage() {
  const { selectedMonth, selectedYear } = useUIStore()
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [spent, setSpent] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editBudget, setEditBudget] = useState<Budget | null>(null)
  const [deletingBudget, setDeletingBudget] = useState<Budget | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  // Modal fields
  const [modalCategory, setModalCategory] = useState<Category>('food')
  const [modalLimit, setModalLimit] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [bData, txs] = await Promise.all([
        getBudgetsByMonth(selectedMonth, selectedYear),
        getTransactionsByMonth(selectedYear, selectedMonth),
      ])
      setBudgets(bData)

      const totals: Record<string, number> = {}
      txs.filter(t => t.type === 'expense').forEach(t => {
        totals[t.category] = (totals[t.category] ?? 0) + Number(t.amount)
      })
      setSpent(totals)
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }, [selectedMonth, selectedYear])

  useEffect(() => { fetchData() }, [fetchData])

  const openCreate = () => {
    setEditBudget(null)
    setModalCategory('food')
    setModalLimit('')
    setModalOpen(true)
  }

  const openEdit = (b: Budget) => {
    setEditBudget(b)
    setModalCategory(b.category as Category)
    setModalLimit(String(b.monthly_limit))
    setModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const numLimit = parseFloat(modalLimit.replace(',', '.'))
    if (isNaN(numLimit) || numLimit <= 0) return

    setSaving(true)
    try {
      await upsertBudget({
        category: modalCategory,
        monthly_limit: numLimit,
        month: selectedMonth,
        year: selectedYear,
      })
      toast(editBudget ? 'Orçamento atualizado!' : 'Orçamento criado!', 'success')
      setModalOpen(false)
      fetchData()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro ao salvar', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deletingBudget) return
    setDeleteLoading(true)
    try {
      await deleteBudget(deletingBudget.id)
      toast('Orçamento removido', 'success')
      setDeletingBudget(null)
      fetchData()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro ao excluir', 'error')
    } finally {
      setDeleteLoading(false)
    }
  }

  // Summary
  const withinBudget = budgets.filter(b => (spent[b.category] ?? 0) <= b.monthly_limit).length
  const overBudget = budgets.length - withinBudget

  // Categories already with a budget (to filter in modal)
  const usedCategories = budgets.map(b => b.category)
  const availableCategories = editBudget
    ? EXPENSE_CATEGORIES
    : EXPENSE_CATEGORIES.filter(c => !usedCategories.includes(c))

  return (
    <div className="flex flex-col gap-4 pb-4">
      <div className="flex items-center justify-between px-4 pt-4">
        <h1 className="text-lg font-bold text-gray-900">Orçamentos</h1>
        <Button size="sm" onClick={openCreate}>+ Novo</Button>
      </div>

      <MonthSelector />

      {/* Summary */}
      {budgets.length > 0 && (
        <div className="grid grid-cols-2 gap-3 px-4">
          <Card padding="sm" className="text-center">
            <p className="text-2xl font-bold text-income">{withinBudget}</p>
            <p className="text-[11px] text-neutral">Dentro do limite</p>
          </Card>
          <Card padding="sm" className="text-center">
            <p className="text-2xl font-bold text-expense">{overBudget}</p>
            <p className="text-[11px] text-neutral">Acima do limite</p>
          </Card>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-12"><Spinner /></div>
      ) : budgets.length === 0 ? (
        <EmptyState
          icon="🎯"
          title="Nenhum orçamento"
          description="Defina limites por categoria para controlar seus gastos"
          action={<Button size="sm" onClick={openCreate}>Criar orçamento</Button>}
        />
      ) : (
        <div className="flex flex-col gap-3 px-4">
          {budgets.map((b) => {
            const cat = CATEGORY_CONFIG[b.category as Category]
            const catSpent = spent[b.category] ?? 0
            const isOver = catSpent > b.monthly_limit

            return (
              <Card key={b.id} padding="sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-base"
                      style={{ backgroundColor: cat?.bg }}
                    >
                      {cat?.emoji}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{cat?.label}</p>
                      <p className="text-[11px] text-neutral">
                        {fmtCurrency(catSpent)} / {fmtCurrency(b.monthly_limit)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold ${isOver ? 'text-expense' : 'text-income'}`}>
                      {fmtPercent(catSpent, b.monthly_limit)}
                    </span>
                    <button
                      onClick={() => openEdit(b)}
                      className="text-xs text-brand-500 hover:text-brand-600"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => setDeletingBudget(b)}
                      className="text-xs text-gray-400 hover:text-expense"
                    >
                      ✕
                    </button>
                  </div>
                </div>
                <ProgressBar value={catSpent} max={b.monthly_limit} className="mt-2" />
                {isOver && (
                  <p className="mt-1 text-[11px] text-expense">
                    Excedeu em {fmtCurrency(catSpent - b.monthly_limit)}
                  </p>
                )}
              </Card>
            )
          })}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editBudget ? 'Editar orçamento' : 'Novo orçamento'}
      >
        <form onSubmit={handleSave} className="flex flex-col gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Categoria</label>
            <div className="flex flex-wrap gap-1.5">
              {availableCategories.map((cat) => {
                const cfg = CATEGORY_CONFIG[cat]
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setModalCategory(cat)}
                    disabled={!!editBudget}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition disabled:opacity-50 ${
                      modalCategory === cat ? 'ring-2 ring-brand-400 ring-offset-1' : ''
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
            label="Limite mensal (R$)"
            value={modalLimit}
            onChange={(e) => setModalLimit(e.target.value)}
            placeholder="0,00"
            inputMode="decimal"
            required
          />

          <Button type="submit" loading={saving} className="mt-2 w-full">
            {editBudget ? 'Salvar alterações' : 'Criar orçamento'}
          </Button>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        open={!!deletingBudget}
        onClose={() => setDeletingBudget(null)}
        title="Remover orçamento"
      >
        <p className="mb-4 text-sm text-gray-600">
          Remover o limite de <strong>{CATEGORY_CONFIG[deletingBudget?.category as Category]?.label}</strong>?
        </p>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => setDeletingBudget(null)} className="flex-1">
            Cancelar
          </Button>
          <Button variant="danger" onClick={handleDelete} loading={deleteLoading} className="flex-1">
            Remover
          </Button>
        </div>
      </Modal>
    </div>
  )
}
