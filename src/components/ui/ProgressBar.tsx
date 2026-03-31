interface ProgressBarProps {
  value: number
  max: number
  className?: string
}

function getColor(percent: number): string {
  if (percent >= 100) return 'bg-expense'
  if (percent >= 70) return 'bg-warning'
  return 'bg-income'
}

export function ProgressBar({ value, max, className = '' }: ProgressBarProps) {
  const percent = max === 0 ? 0 : Math.min((value / max) * 100, 100)

  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-gray-100 ${className}`}>
      <div
        className={`h-full rounded-full transition-all duration-500 ${getColor(percent)}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}
