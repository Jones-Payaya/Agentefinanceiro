import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { useUIStore } from '../../store/uiStore'
import { useAnalysis } from '../../hooks/useAnalysis'
import { MonthSelector } from '../../components/layout/MonthSelector'
import { Card } from '../../components/ui/Card'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { Spinner } from '../../components/ui/Spinner'
import { CATEGORY_CONFIG } from '../../utils/categoryRules'
import { fmtCurrency } from '../../utils/formatters'


function ScoreRing({ score }: { score: number }) {
  const radius = 50
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const color = score >= 75 ? '#1D9E75' : score >= 50 ? '#EF9F27' : '#E24B4A'

  return (
    <div className="relative flex h-[130px] w-[130px] items-center justify-center">
      <svg className="absolute" width="130" height="130" viewBox="0 0 130 130">
        <circle cx="65" cy="65" r={radius} fill="none" stroke="#f0f0f0" strokeWidth="10" />
        <circle
          cx="65" cy="65" r={radius} fill="none"
          stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={offset}
          transform="rotate(-90 65 65)"
          className="transition-all duration-1000"
        />
      </svg>
      <div className="text-center">
        <p className="text-3xl font-bold" style={{ color }}>{score}</p>
        <p className="text-[10px] text-neutral">de 100</p>
      </div>
    </div>
  )
}

export function AnalysisPage() {
  const { selectedMonth, selectedYear } = useUIStore()
  const {
    loading,
    healthScore,
    balanceHistory,
    categoryBreakdown,
    sourceRanking,
    savingsAdvice,
    totalIncome,
    totalExpense,
  } = useAnalysis(selectedYear, selectedMonth)

  if (loading) {
    return (
      <div className="flex justify-center py-20"><Spinner /></div>
    )
  }

  return (
    <div className="flex flex-col gap-4 pb-4">
      <div className="px-4 pt-4">
        <h1 className="text-lg font-bold text-gray-900">Análises</h1>
      </div>

      <MonthSelector />

      {/* Health Score */}
      <Card className="mx-4 flex flex-col items-center">
        <p className="mb-2 text-sm font-semibold text-gray-800">Saúde financeira</p>
        <ScoreRing score={healthScore} />
        <div className="mt-3 grid w-full grid-cols-2 gap-2 text-center text-xs">
          <div>
            <p className="text-neutral">Receita</p>
            <p className="font-bold text-income">{fmtCurrency(totalIncome)}</p>
          </div>
          <div>
            <p className="text-neutral">Despesa</p>
            <p className="font-bold text-expense">{fmtCurrency(totalExpense)}</p>
          </div>
        </div>
        <div className="mt-2 flex flex-col gap-1 text-[11px] text-neutral">
          <span>+25 pts: saldo positivo</span>
          <span>+25 pts: categorias dentro do orçamento</span>
          <span>+25 pts: sem boletos em atraso</span>
          <span>+25 pts: poupança &gt; 10% da receita</span>
        </div>
      </Card>

      {/* Balance evolution chart */}
      {balanceHistory.length > 0 && (
        <Card className="mx-4">
          <p className="mb-3 text-sm font-semibold text-gray-800">Evolução do saldo (12 meses)</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={balanceHistory}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip
                formatter={(value) => fmtCurrency(Number(value))}
                contentStyle={{ borderRadius: 12, fontSize: 12, border: '1px solid #eee' }}
              />
              <Line
                type="monotone" dataKey="balance" name="Saldo"
                stroke="#7c6af7" strokeWidth={2} dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Category breakdown */}
      {categoryBreakdown.length > 0 && (
        <Card className="mx-4">
          <p className="mb-3 text-sm font-semibold text-gray-800">Gastos por categoria</p>
          <div className="flex flex-col gap-3">
            {categoryBreakdown.map((item) => {
              const cat = CATEGORY_CONFIG[item.category]
              const diffColor = item.diff > 0 ? 'text-expense' : item.diff < 0 ? 'text-income' : 'text-neutral'
              const diffSign = item.diff > 0 ? '+' : ''
              return (
                <div key={item.category}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-gray-700">
                      {cat?.emoji} {cat?.label}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-800">{fmtCurrency(item.total)}</span>
                      <span className="text-[10px] text-neutral">{Math.round(item.percent)}%</span>
                      {item.prevTotal > 0 && (
                        <span className={`text-[10px] font-medium ${diffColor}`}>
                          {diffSign}{Math.round(item.diff)}%
                        </span>
                      )}
                    </div>
                  </div>
                  <ProgressBar value={item.percent} max={100} />
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* Source ranking */}
      {sourceRanking.length > 0 && (
        <Card className="mx-4">
          <p className="mb-3 text-sm font-semibold text-gray-800">Ranking de fontes</p>
          <div className="flex flex-col divide-y divide-gray-50">
            {sourceRanking.map((s, i) => (
              <div key={s.source} className="flex items-center gap-3 py-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-600">
                  {i + 1}
                </span>
                <span className="flex-1 text-sm text-gray-700">{s.source}</span>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-800">{fmtCurrency(s.total)}</p>
                  <p className="text-[10px] text-neutral">{s.count}x</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Savings advice */}
      {savingsAdvice.length > 0 && (
        <Card className="mx-4 bg-amber-50">
          <p className="mb-2 text-sm font-semibold text-gray-800">💡 Onde posso economizar?</p>
          <div className="flex flex-col gap-1.5">
            {savingsAdvice.map((advice, i) => (
              <p key={i} className="text-xs text-gray-700">• {advice}</p>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
