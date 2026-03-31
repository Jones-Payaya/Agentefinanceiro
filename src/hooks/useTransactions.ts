import { useState, useEffect, useCallback } from 'react'
import { getTransactionsByMonth } from '../services/transactions'
import type { Transaction, Category } from '../types'

export function useTransactionsByMonth(year: number, month: number) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getTransactionsByMonth(year, month)
      setTransactions(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar transações')
    } finally {
      setLoading(false)
    }
  }, [year, month])

  useEffect(() => { fetch() }, [fetch])

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const balance = totalIncome - totalExpense

  const byCategory = transactions
    .filter((t) => t.type === 'expense')
    .reduce<Record<string, number>>((acc, t) => {
      acc[t.category] = (acc[t.category] ?? 0) + Number(t.amount)
      return acc
    }, {})

  const topSources = Object.entries(
    transactions
      .filter((t) => t.type === 'expense' && t.source)
      .reduce<Record<string, { total: number; count: number }>>((acc, t) => {
        const key = t.source!
        if (!acc[key]) acc[key] = { total: 0, count: 0 }
        acc[key].total += Number(t.amount)
        acc[key].count += 1
        return acc
      }, {})
  )
    .map(([source, data]) => ({ source, ...data }))
    .sort((a, b) => b.total - a.total)

  const recent = transactions.slice(0, 5)

  return {
    transactions,
    loading,
    error,
    refetch: fetch,
    totalIncome,
    totalExpense,
    balance,
    byCategory: byCategory as Record<Category, number>,
    topSources,
    recent,
  }
}
