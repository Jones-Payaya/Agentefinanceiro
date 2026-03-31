import { Card } from '../../components/ui/Card'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { CATEGORY_CONFIG } from '../../utils/categoryRules'
import { fmtCurrency } from '../../utils/formatters'
import type { Budget, Category } from '../../types'

interface BudgetProgressProps {
  budgets: Budget[]
  byCategory: Record<string, number>
}

export function BudgetProgress({ budgets, byCategory }: BudgetProgressProps) {
  if (budgets.length === 0) return null

  return (
    <div className="mx-4 flex flex-col gap-2">
      <p className="text-sm font-semibold text-gray-800">Orçamentos</p>
      <Card padding="sm">
        <div className="flex flex-col gap-3">
          {budgets.map((b) => {
            const spent = byCategory[b.category] ?? 0
            const cat = CATEGORY_CONFIG[b.category as Category]
            return (
              <div key={b.id}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-gray-600">
                    {cat?.emoji ?? '📦'} {cat?.label ?? b.category}
                  </span>
                  <span className="font-medium text-gray-800">
                    {fmtCurrency(spent)} / {fmtCurrency(b.monthly_limit)}
                  </span>
                </div>
                <ProgressBar value={spent} max={b.monthly_limit} />
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
