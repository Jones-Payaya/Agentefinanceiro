import { Card } from '../../components/ui/Card'
import { fmtCurrency } from '../../utils/formatters'
import type { Category } from '../../types'
import type { Budget } from '../../types'

interface InsightsProps {
  totalIncome: number
  totalExpense: number
  byCategory: Record<string, number>
  budgets: Budget[]
  overdueBoletos: number
  topSources: Array<{ source: string; total: number; count: number }>
}

export function Insights({
  totalIncome,
  totalExpense,
  byCategory,
  budgets,
  overdueBoletos,
  topSources,
}: InsightsProps) {
  const messages: Array<{ emoji: string; text: string; type: 'warning' | 'info' | 'danger' }> = []

  // Gasto vs receita
  if (totalIncome > 0) {
    const percent = Math.round((totalExpense / totalIncome) * 100)
    if (percent >= 90) {
      messages.push({
        emoji: '⚠️',
        text: `Atenção: você já usou ${percent}% da sua receita este mês`,
        type: 'warning',
      })
    }
  }

  // Orçamentos estourados
  budgets.forEach((b) => {
    const spent = byCategory[b.category as Category] ?? 0
    if (spent > b.monthly_limit) {
      const excess = spent - b.monthly_limit
      messages.push({
        emoji: '🔴',
        text: `${b.category} estourou o limite em ${fmtCurrency(excess)}`,
        type: 'danger',
      })
    }
  })

  // Boletos atrasados
  if (overdueBoletos > 0) {
    messages.push({
      emoji: '📌',
      text: `Você tem ${overdueBoletos} boleto(s) em atraso`,
      type: 'danger',
    })
  }

  // Projeção
  const today = new Date()
  const dayOfMonth = today.getDate()
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
  if (dayOfMonth >= 5 && totalExpense > 0) {
    const projected = (totalExpense / dayOfMonth) * daysInMonth
    messages.push({
      emoji: '📈',
      text: `No ritmo atual, você vai gastar ${fmtCurrency(projected)} este mês`,
      type: 'info',
    })
  }

  // Top fonte
  if (topSources.length > 0 && totalExpense > 0) {
    const top = topSources[0]
    const percent = Math.round((top.total / totalExpense) * 100)
    if (percent >= 10) {
      messages.push({
        emoji: '🏷️',
        text: `${top.source} representa ${percent}% dos seus gastos (${top.count}x)`,
        type: 'info',
      })
    }
  }

  if (messages.length === 0) return null

  const bgColors = {
    warning: 'bg-amber-50',
    danger: 'bg-red-50',
    info: 'bg-brand-50',
  }

  return (
    <div className="mx-4 flex flex-col gap-2">
      <p className="text-sm font-semibold text-gray-800">Insights</p>
      {messages.map((m, i) => (
        <Card key={i} padding="sm" className={bgColors[m.type]}>
          <p className="text-xs text-gray-700">
            {m.emoji} {m.text}
          </p>
        </Card>
      ))}
    </div>
  )
}
