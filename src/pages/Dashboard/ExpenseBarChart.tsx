import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts'
import { Card } from '../../components/ui/Card'
import { fmtCurrency } from '../../utils/formatters'
import { getTransactionsByMonth } from '../../services/transactions'
import { useState, useEffect } from 'react'

const MONTH_SHORT = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
]

interface ChartData {
  name: string
  receitas: number
  despesas: number
}

export function ExpenseBarChart({ currentYear, currentMonth }: {
  currentYear: number
  currentMonth: number
}) {
  const [data, setData] = useState<ChartData[]>([])

  useEffect(() => {
    async function load() {
      const months: ChartData[] = []

      for (let i = 5; i >= 0; i--) {
        let m = currentMonth - i
        let y = currentYear
        while (m <= 0) { m += 12; y -= 1 }

        try {
          const txs = await getTransactionsByMonth(y, m)
          const income = txs
            .filter((t) => t.type === 'income')
            .reduce((s, t) => s + Number(t.amount), 0)
          const expense = txs
            .filter((t) => t.type === 'expense')
            .reduce((s, t) => s + Number(t.amount), 0)

          months.push({
            name: MONTH_SHORT[m - 1],
            receitas: income,
            despesas: expense,
          })
        } catch {
          months.push({ name: MONTH_SHORT[m - 1], receitas: 0, despesas: 0 })
        }
      }

      setData(months)
    }
    load()
  }, [currentYear, currentMonth])

  if (data.length === 0) return null

  return (
    <Card className="mx-4">
      <p className="mb-3 text-sm font-semibold text-gray-800">Receitas vs Despesas</p>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} barGap={2}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis hide />
          <Tooltip
            formatter={(value) => fmtCurrency(Number(value))}
            contentStyle={{ borderRadius: 12, fontSize: 12, border: '1px solid #eee' }}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 11 }}
          />
          <Bar dataKey="receitas" fill="#1D9E75" radius={[4, 4, 0, 0]} maxBarSize={24} />
          <Bar dataKey="despesas" fill="#E24B4A" radius={[4, 4, 0, 0]} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  )
}
