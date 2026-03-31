import { useState, useEffect, useCallback } from 'react'
import { getTransactionsByMonth } from '../services/transactions'
import { getBoletos } from '../services/boletos'
import { getBudgetsByMonth } from '../services/budgets'
import { daysUntil } from '../utils/formatters'
import type { Transaction, Category } from '../types'

interface CategoryBreakdown {
  category: Category
  total: number
  percent: number
  prevTotal: number
  diff: number
}

interface SourceRanking {
  source: string
  total: number
  count: number
}

interface BalancePoint {
  label: string
  balance: number
  income: number
  expense: number
}

export function useAnalysis(year: number, month: number) {
  const [loading, setLoading] = useState(true)
  const [healthScore, setHealthScore] = useState(0)
  const [balanceHistory, setBalanceHistory] = useState<BalancePoint[]>([])
  const [categoryBreakdown, setCategoryBreakdown] = useState<CategoryBreakdown[]>([])
  const [sourceRanking, setSourceRanking] = useState<SourceRanking[]>([])
  const [savingsAdvice, setSavingsAdvice] = useState<string[]>([])
  const [totalIncome, setTotalIncome] = useState(0)
  const [totalExpense, setTotalExpense] = useState(0)

  const MONTH_SHORT = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      // Current month transactions
      const currentTxs = await getTransactionsByMonth(year, month)
      const income = currentTxs.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0)
      const expense = currentTxs.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0)
      setTotalIncome(income)
      setTotalExpense(expense)

      // Previous month transactions
      const prevM = month === 1 ? 12 : month - 1
      const prevY = month === 1 ? year - 1 : year
      const prevTxs = await getTransactionsByMonth(prevY, prevM)

      // Budget + boletos + installments
      const [budgets, boletos] = await Promise.all([
        getBudgetsByMonth(month, year),
        getBoletos(),
      ])

      // --- Health Score ---
      let score = 0
      const balance = income - expense
      if (balance > 0) score += 25

      const catTotals = buildCategoryTotals(currentTxs)
      const allWithinBudget = budgets.every(b => (catTotals[b.category as Category] ?? 0) <= b.monthly_limit)
      if (budgets.length === 0 || allWithinBudget) score += 25

      const overdueBoletos = boletos.filter(b => b.status !== 'paid' && daysUntil(b.due_date) < 0)
      if (overdueBoletos.length === 0) score += 25

      const savingsRate = income > 0 ? balance / income : 0
      if (savingsRate > 0.1) score += 25

      setHealthScore(score)

      // --- Balance history (12 months) ---
      const history: BalancePoint[] = []
      for (let i = 11; i >= 0; i--) {
        let m = month - i
        let y = year
        while (m <= 0) { m += 12; y -= 1 }
        try {
          const txs = await getTransactionsByMonth(y, m)
          const inc = txs.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0)
          const exp = txs.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0)
          history.push({ label: MONTH_SHORT[m - 1], balance: inc - exp, income: inc, expense: exp })
        } catch {
          history.push({ label: MONTH_SHORT[m - 1], balance: 0, income: 0, expense: 0 })
        }
      }
      setBalanceHistory(history)

      // --- Category breakdown with comparison ---
      const prevCatTotals = buildCategoryTotals(prevTxs)
      const totalExp = Object.values(catTotals).reduce((s, v) => s + v, 0)
      const breakdown: CategoryBreakdown[] = Object.entries(catTotals)
        .filter(([, v]) => v > 0)
        .map(([cat, total]) => {
          const prev = prevCatTotals[cat as Category] ?? 0
          return {
            category: cat as Category,
            total,
            percent: totalExp > 0 ? (total / totalExp) * 100 : 0,
            prevTotal: prev,
            diff: prev > 0 ? ((total - prev) / prev) * 100 : 0,
          }
        })
        .sort((a, b) => b.total - a.total)
      setCategoryBreakdown(breakdown)

      // --- Source ranking ---
      const sources: Record<string, { total: number; count: number }> = {}
      currentTxs.filter(t => t.type === 'expense' && t.source).forEach(t => {
        const k = t.source!
        if (!sources[k]) sources[k] = { total: 0, count: 0 }
        sources[k].total += Number(t.amount)
        sources[k].count += 1
      })
      const ranked = Object.entries(sources)
        .map(([source, data]) => ({ source, ...data }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 10)
      setSourceRanking(ranked)

      // --- Savings advice (categories above 3-month average) ---
      const advice: string[] = []
      const last3Totals: Record<string, number[]> = {}
      for (let i = 1; i <= 3; i++) {
        let m2 = month - i
        let y2 = year
        while (m2 <= 0) { m2 += 12; y2 -= 1 }
        try {
          const txs3 = await getTransactionsByMonth(y2, m2)
          const cat3 = buildCategoryTotals(txs3)
          for (const [c, v] of Object.entries(cat3)) {
            if (!last3Totals[c]) last3Totals[c] = []
            last3Totals[c].push(v)
          }
        } catch { /* skip */ }
      }
      for (const [cat, totals] of Object.entries(last3Totals)) {
        if (totals.length === 0) continue
        const avg = totals.reduce((s, v) => s + v, 0) / totals.length
        const current = catTotals[cat as Category] ?? 0
        if (current > avg * 1.2 && avg > 0) {
          const pct = Math.round(((current - avg) / avg) * 100)
          advice.push(`${cat} está ${pct}% acima da média dos últimos 3 meses`)
        }
      }
      setSavingsAdvice(advice)

    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }, [year, month])

  useEffect(() => { fetch() }, [fetch])

  return {
    loading,
    healthScore,
    balanceHistory,
    categoryBreakdown,
    sourceRanking,
    savingsAdvice,
    totalIncome,
    totalExpense,
  }
}

function buildCategoryTotals(txs: Transaction[]): Record<Category, number> {
  const totals: Partial<Record<Category, number>> = {}
  txs.filter(t => t.type === 'expense').forEach(t => {
    totals[t.category as Category] = (totals[t.category as Category] ?? 0) + Number(t.amount)
  })
  return totals as Record<Category, number>
}
