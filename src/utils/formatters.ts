import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export const fmtCurrency = (value: number): string =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)

export const fmtDate = (dateStr: string): string => {
  const [y, m, d] = dateStr.split('-')
  return `${d}/${m}/${y}`
}

export const fmtRelativeDate = (dateStr: string): string => {
  const date = new Date(dateStr + 'T00:00:00')
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const diff = Math.round((date.getTime() - today.getTime()) / 86400000)
  if (diff === 0) return 'hoje'
  if (diff === -1) return 'ontem'
  if (diff === -2) return 'anteontem'
  return format(date, "d 'de' MMM", { locale: ptBR })
}

export const fmtPercent = (value: number, total: number): string =>
  total === 0 ? '0%' : `${Math.round((value / total) * 100)}%`

export const daysUntil = (dateStr: string): number => {
  const due = new Date(dateStr + 'T00:00:00')
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.round((due.getTime() - today.getTime()) / 86400000)
}
