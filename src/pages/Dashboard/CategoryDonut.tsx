import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import { Card } from '../../components/ui/Card'
import { CATEGORY_CONFIG } from '../../utils/categoryRules'
import type { Category } from '../../types'

interface CategoryDonutProps {
  byCategory: Record<string, number>
}

export function CategoryDonut({ byCategory }: CategoryDonutProps) {
  const entries = Object.entries(byCategory)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  if (entries.length === 0) return null

  const data = entries.map(([cat, value]) => ({
    name: CATEGORY_CONFIG[cat as Category]?.label ?? cat,
    value,
    color: CATEGORY_CONFIG[cat as Category]?.color ?? '#888',
    emoji: CATEGORY_CONFIG[cat as Category]?.emoji ?? '📦',
  }))

  const total = data.reduce((s, d) => s + d.value, 0)

  return (
    <Card className="mx-4">
      <p className="mb-3 text-sm font-semibold text-gray-800">Gastos por categoria</p>
      <div className="flex items-center gap-4">
        <div className="h-[140px] w-[140px] flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={38}
                outerRadius={65}
                dataKey="value"
                strokeWidth={2}
                stroke="#fff"
              >
                {data.map((d, i) => (
                  <Cell key={i} fill={d.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-col gap-2 overflow-hidden">
          {data.map((d) => (
            <div key={d.name} className="flex items-center gap-2 text-xs">
              <span
                className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                style={{ backgroundColor: d.color }}
              />
              <span className="truncate text-gray-600">
                {d.emoji} {d.name}
              </span>
              <span className="ml-auto flex-shrink-0 font-semibold text-gray-800">
                {Math.round((d.value / total) * 100)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
