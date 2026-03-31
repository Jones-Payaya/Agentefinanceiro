import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { fmtCurrency, daysUntil } from '../../utils/formatters'
import type { Installment, Boleto } from '../../types'

interface UpcomingCardsProps {
  installments: Installment[]
  boletos: Boleto[]
}

export function UpcomingCards({ installments, boletos }: UpcomingCardsProps) {
  if (installments.length === 0 && boletos.length === 0) return null

  return (
    <div className="mx-4 flex flex-col gap-2">
      <p className="text-sm font-semibold text-gray-800">Próximos vencimentos</p>

      {installments.map((inst) => (
        <Card key={inst.id} padding="sm" className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-800">{inst.description}</p>
            <p className="text-[11px] text-neutral">
              Parcela {inst.paid_installments + 1}/{inst.total_installments}
              {inst.store && ` · ${inst.store}`}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-expense">
              {fmtCurrency(Number(inst.installment_amount))}
            </p>
            <Badge variant="warning">dia {inst.due_day}</Badge>
          </div>
        </Card>
      ))}

      {boletos.map((b) => {
        const days = daysUntil(b.due_date)
        const isOverdue = days < 0
        return (
          <Card key={b.id} padding="sm" className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-800">{b.name}</p>
              <p className="text-[11px] text-neutral">
                {isOverdue
                  ? `Vencido há ${Math.abs(days)} dia(s)`
                  : days === 0
                    ? 'Vence hoje'
                    : `Vence em ${days} dia(s)`}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-expense">
                {fmtCurrency(Number(b.amount))}
              </p>
              <Badge variant={isOverdue ? 'danger' : 'warning'}>
                {isOverdue ? 'Vencido' : 'A vencer'}
              </Badge>
            </div>
          </Card>
        )
      })}
    </div>
  )
}
