import { Card } from '../../components/ui/Card'
import { CATEGORY_CONFIG } from '../../utils/categoryRules'
import { fmtCurrency, fmtRelativeDate } from '../../utils/formatters'
import type { Transaction, Category } from '../../types'

interface RecentTransactionsProps {
  transactions: Transaction[]
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  if (transactions.length === 0) return null

  return (
    <Card className="mx-4">
      <p className="mb-3 text-sm font-semibold text-gray-800">Transações recentes</p>
      <div className="flex flex-col divide-y divide-gray-50">
        {transactions.map((t) => {
          const cat = CATEGORY_CONFIG[t.category as Category]
          const isExpense = t.type === 'expense'

          return (
            <div key={t.id} className="flex items-center gap-3 py-2.5">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl text-base"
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
                </p>
              </div>
              <span
                className={`text-sm font-bold ${isExpense ? 'text-expense' : 'text-income'}`}
              >
                {isExpense ? '- ' : '+ '}
                {fmtCurrency(Number(t.amount))}
              </span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
