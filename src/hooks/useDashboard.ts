import { useState, useEffect, useCallback } from 'react'
import { getActiveInstallments } from '../services/installments'
import { getBoletos } from '../services/boletos'
import { getBudgetsByMonth } from '../services/budgets'
import { daysUntil } from '../utils/formatters'
import type { Installment, Boleto, Budget } from '../types'

export function useDashboardExtras(year: number, month: number) {
  const [installments, setInstallments] = useState<Installment[]>([])
  const [boletos, setBoletos] = useState<Boleto[]>([])
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const [inst, bol, bud] = await Promise.all([
        getActiveInstallments(),
        getBoletos(),
        getBudgetsByMonth(month, year),
      ])
      setInstallments(inst)
      setBoletos(bol)
      setBudgets(bud)
    } catch {
      // silently fail — dashboard still works without these
    } finally {
      setLoading(false)
    }
  }, [year, month])

  useEffect(() => { fetch() }, [fetch])

  const installmentsTotal = installments.reduce(
    (sum, i) => sum + Number(i.installment_amount),
    0
  )

  const upcomingInstallments = installments.filter((i) => {
    const today = new Date()
    const dueDate = new Date(today.getFullYear(), today.getMonth(), i.due_day)
    if (dueDate < today) dueDate.setMonth(dueDate.getMonth() + 1)
    const diff = Math.round((dueDate.getTime() - today.getTime()) / 86400000)
    return diff >= 0 && diff <= 7
  })

  const urgentBoletos = boletos.filter((b) => {
    if (b.status === 'paid') return false
    const days = daysUntil(b.due_date)
    return days <= 3
  })

  const overdueBoletos = boletos.filter(
    (b) => b.status !== 'paid' && daysUntil(b.due_date) < 0
  )

  return {
    installments,
    boletos,
    budgets,
    loading,
    refetch: fetch,
    installmentsTotal,
    upcomingInstallments,
    urgentBoletos,
    overdueBoletos,
  }
}
