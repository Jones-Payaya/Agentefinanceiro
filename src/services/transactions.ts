import { supabase, getUserId } from './supabase'
import type { Transaction, Category, TransactionType } from '../types'

export interface CreateTransactionInput {
  description: string
  amount: number
  type: TransactionType
  category: Category
  source?: string
  date: string
  notes?: string
  created_via?: 'manual' | 'chat'
}

export interface TransactionFilters {
  type?: TransactionType
  category?: Category
  startDate?: string
  endDate?: string
  search?: string
  limit?: number
  offset?: number
}

export async function createTransaction(
  input: CreateTransactionInput
): Promise<Transaction> {
  const user_id = await getUserId()
  const { data, error } = await supabase
    .from('transactions')
    .insert({
      user_id,
      description: input.description,
      amount: input.amount,
      type: input.type,
      category: input.category,
      source: input.source ?? null,
      date: input.date,
      notes: input.notes ?? null,
      created_via: input.created_via ?? 'manual',
    })
    .select()
    .single()

  if (error) throw error
  return data as Transaction
}

export async function getTransactions(
  filters: TransactionFilters = {}
): Promise<Transaction[]> {
  let query = supabase
    .from('transactions')
    .select('*')
    .order('date', { ascending: false })

  if (filters.type) {
    query = query.eq('type', filters.type)
  }
  if (filters.category) {
    query = query.eq('category', filters.category)
  }
  if (filters.startDate) {
    query = query.gte('date', filters.startDate)
  }
  if (filters.endDate) {
    query = query.lte('date', filters.endDate)
  }
  if (filters.search) {
    query = query.or(
      `description.ilike.%${filters.search}%,source.ilike.%${filters.search}%`
    )
  }
  if (filters.limit) {
    query = query.limit(filters.limit)
  }
  if (filters.offset) {
    query = query.range(
      filters.offset,
      filters.offset + (filters.limit ?? 20) - 1
    )
  }

  const { data, error } = await query
  if (error) throw error
  return data as Transaction[]
}

export async function getTransactionsByMonth(
  year: number,
  month: number
): Promise<Transaction[]> {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  const endMonth = month === 12 ? 1 : month + 1
  const endYear = month === 12 ? year + 1 : year
  const endDate = `${endYear}-${String(endMonth).padStart(2, '0')}-01`

  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .gte('date', startDate)
    .lt('date', endDate)
    .order('date', { ascending: false })

  if (error) throw error
  return data as Transaction[]
}

export async function updateTransaction(
  id: string,
  input: Partial<CreateTransactionInput>
): Promise<Transaction> {
  const { data, error } = await supabase
    .from('transactions')
    .update(input)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Transaction
}

export async function deleteTransaction(id: string): Promise<void> {
  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id)

  if (error) throw error
}
