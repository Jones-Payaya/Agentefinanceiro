import { Card } from '../../components/ui/Card'
import { fmtCurrency } from '../../utils/formatters'

interface SummaryCardsProps {
  totalIncome: number
  totalExpense: number
  balance: number
  installmentsTotal: number
}

const cards = [
  { key: 'income', label: 'Receitas', emoji: '💰', colorClass: 'text-income' },
  { key: 'expense', label: 'Despesas', emoji: '💸', colorClass: 'text-expense' },
  { key: 'balance', label: 'Saldo', emoji: '📊', colorClass: '' },
  { key: 'committed', label: 'Comprometido', emoji: '🔒', colorClass: 'text-warning' },
] as const

export function SummaryCards({
  totalIncome,
  totalExpense,
  balance,
  installmentsTotal,
}: SummaryCardsProps) {
  const values: Record<string, number> = {
    income: totalIncome,
    expense: totalExpense,
    balance,
    committed: installmentsTotal,
  }

  return (
    <div className="grid grid-cols-2 gap-3 px-4">
      {cards.map((card) => {
        const value = values[card.key]
        const dynamicColor =
          card.key === 'balance'
            ? value >= 0
              ? 'text-income'
              : 'text-expense'
            : card.colorClass

        return (
          <Card key={card.key} padding="sm">
            <div className="flex items-center gap-1.5 text-xs text-neutral">
              <span>{card.emoji}</span>
              {card.label}
            </div>
            <p className={`mt-1 text-lg font-bold ${dynamicColor}`}>
              {fmtCurrency(value)}
            </p>
          </Card>
        )
      })}
    </div>
  )
}
