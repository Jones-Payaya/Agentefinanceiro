import { useState, useEffect, useCallback } from 'react'
import { getTransactions, type TransactionFilters } from '../../services/transactions'
import { CATEGORY_CONFIG, ALL_CATEGORIES } from '../../utils/categoryRules'
import { fmtCurrency, fmtRelativeDate } from '../../utils/formatters'
import { EmptyState } from '../../components/ui/EmptyState'
import { Spinner } from '../../components/ui/Spinner'
import { Button } from '../../components/ui/Button'
import { TransactionModal } from './TransactionModal'
import { DeleteConfirmModal } from './DeleteConfirmModal'
import type { Transaction, Category, TransactionType } from '../../types'

const PAGE_SIZE = 20

export function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)

  // Filters
  const [typeFilter, setTypeFilter] = useState<TransactionType | ''>('')
  const [categoryFilter, setCategoryFilter] = useState<Category | ''>('')
  const [search, setSearch] = useState('')
  const [searchDebounced, setSearchDebounced] = useState('')

  // Modals
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTx, setEditingTx] = useState<Transaction | null>(null)
  const [deletingTx, setDeletingTx] = useState<Transaction | null>(null)

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setSearchDebounced(search), 400)
    return () => clearTimeout(timer)
  }, [search])

  const buildFilters = useCallback(
    (offset = 0): TransactionFilters => ({
      type: typeFilter || undefined,
      category: categoryFilter || undefined,
      search: searchDebounced || undefined,
      limit: PAGE_SIZE,
      offset,
    }),
    [typeFilter, categoryFilter, searchDebounced]
  )

  const fetchTransactions = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getTransactions(buildFilters(0))
      setTransactions(data)
      setHasMore(data.length >= PAGE_SIZE)
    } catch {
      // handled silently
    } finally {
      setLoading(false)
    }
  }, [buildFilters])

  useEffect(() => { fetchTransactions() }, [fetchTransactions])

  const loadMore = async () => {
    setLoadingMore(true)
    try {
      const data = await getTransactions(buildFilters(transactions.length))
      setTransactions((prev) => [...prev, ...data])
      setHasMore(data.length >= PAGE_SIZE)
    } catch {
      // handled silently
    } finally {
      setLoadingMore(false)
    }
  }

  const handleSaved = () => {
    setEditingTx(null)
    fetchTransactions()
  }

  const handleDeleted = () => {
    setDeletingTx(null)
    fetchTransactions()
  }

  const typeOptions: Array<{ value: TransactionType | ''; label: string }> = [
    { value: '', label: 'Todos' },
    { value: 'expense', label: 'Despesas' },
    { value: 'income', label: 'Receitas' },
  ]

  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4">
        <h1 className="text-lg font-bold text-gray-900">Transações</h1>
        <Button size="sm" onClick={() => { setEditingTx(null); setModalOpen(true) }}>
          + Nova
        </Button>
      </div>

      {/* Search */}
      <div className="px-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por descrição ou fonte..."
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-brand-500"
        />
      </div>

      {/* Type filter */}
      <div className="flex gap-2 px-4">
        {typeOptions.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setTypeFilter(opt.value)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              typeFilter === opt.value
                ? 'bg-brand-500 text-white'
                : 'bg-gray-100 text-gray-500'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Category filter */}
      <div className="flex gap-1.5 overflow-x-auto px-4 no-scrollbar">
        <button
          onClick={() => setCategoryFilter('')}
          className={`flex-shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
            categoryFilter === '' ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-500'
          }`}
        >
          Todas
        </button>
        {ALL_CATEGORIES.map((cat) => {
          const cfg = CATEGORY_CONFIG[cat]
          return (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`flex-shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                categoryFilter === cat ? 'ring-2 ring-brand-400 ring-offset-1' : ''
              }`}
              style={{ backgroundColor: cfg.bg, color: cfg.color }}
            >
              {cfg.emoji} {cfg.label}
            </button>
          )
        })}
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : transactions.length === 0 ? (
        <EmptyState
          icon="📭"
          title="Nenhuma transação"
          description="Use o botão + ou o chat para registrar"
        />
      ) : (
        <div className="flex flex-col">
          {transactions.map((t) => {
            const cat = CATEGORY_CONFIG[t.category as Category]
            const isExpense = t.type === 'expense'
            return (
              <div
                key={t.id}
                className="flex items-center gap-3 border-b border-gray-50 px-4 py-3 active:bg-gray-50 cursor-pointer"
                onClick={() => { setEditingTx(t); setModalOpen(true) }}
              >
                <div
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-lg"
                  style={{ backgroundColor: cat?.bg ?? '#f1f1f1' }}
                >
                  {cat?.emoji ?? '📦'}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="truncate text-sm font-medium text-gray-800">
                    {t.description}
                  </p>
                  <p className="text-[11px] text-neutral">
                    {fmtRelativeDate(t.date)}
                    {t.source && ` · ${t.source}`}
                    {t.created_via === 'chat' && ' · via chat'}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={`text-sm font-bold ${isExpense ? 'text-expense' : 'text-income'}`}>
                    {isExpense ? '- ' : '+ '}{fmtCurrency(Number(t.amount))}
                  </span>
                  <button
                    onClick={(e) => { e.stopPropagation(); setDeletingTx(t) }}
                    className="text-[10px] text-gray-400 hover:text-expense"
                  >
                    Excluir
                  </button>
                </div>
              </div>
            )
          })}

          {hasMore && (
            <div className="flex justify-center py-4">
              <Button
                variant="ghost"
                size="sm"
                loading={loadingMore}
                onClick={loadMore}
              >
                Carregar mais
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <TransactionModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditingTx(null) }}
        onSaved={handleSaved}
        editTransaction={editingTx}
      />

      <DeleteConfirmModal
        open={!!deletingTx}
        onClose={() => setDeletingTx(null)}
        onDeleted={handleDeleted}
        transaction={deletingTx}
      />
    </div>
  )
}
