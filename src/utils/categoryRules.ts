import type { Category } from '../types'

interface CategoryConfig {
  label: string
  emoji: string
  color: string
  bg: string
}

export const CATEGORY_CONFIG: Record<Category, CategoryConfig> = {
  food:      { label: 'Alimentação', emoji: '🍽️', color: '#EF9F27', bg: '#FAEEDA' },
  transport: { label: 'Transporte',  emoji: '🚗', color: '#378ADD', bg: '#E6F1FB' },
  health:    { label: 'Saúde',       emoji: '💊', color: '#D4537E', bg: '#FBEAF0' },
  leisure:   { label: 'Lazer',       emoji: '🎮', color: '#7F77DD', bg: '#EEEDFE' },
  education: { label: 'Educação',    emoji: '📚', color: '#1D9E75', bg: '#E1F5EE' },
  shopping:  { label: 'Compras',     emoji: '🛍️', color: '#D85A30', bg: '#FAECE7' },
  utilities: { label: 'Utilidades',  emoji: '⚡', color: '#185FA5', bg: '#E6F1FB' },
  income:    { label: 'Receita',     emoji: '💰', color: '#1D9E75', bg: '#E1F5EE' },
  other:     { label: 'Outros',      emoji: '📦', color: '#888780', bg: '#F1EFE8' },
}

export const ALL_CATEGORIES: Category[] = [
  'food', 'transport', 'health', 'leisure',
  'education', 'shopping', 'utilities', 'income', 'other',
]

export const EXPENSE_CATEGORIES: Category[] = ALL_CATEGORIES.filter(c => c !== 'income')
