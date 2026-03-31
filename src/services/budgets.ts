import { supabase, getUserId } from './supabase'
import type { Budget } from '../types'

export async function getBudgetsByMonth(
  month: number,
  year: number
): Promise<Budget[]> {
  const { data, error } = await supabase
    .from('budgets')
    .select('*')
    .eq('month', month)
    .eq('year', year)

  if (error) throw error
  return data as Budget[]
}

export interface CreateBudgetInput {
  category: string
  monthly_limit: number
  month: number
  year: number
}

export async function upsertBudget(input: CreateBudgetInput): Promise<Budget> {
  const user_id = await getUserId()
  const { data, error } = await supabase
    .from('budgets')
    .upsert(
      {
        user_id,
        category: input.category,
        monthly_limit: input.monthly_limit,
        month: input.month,
        year: input.year,
      },
      { onConflict: 'user_id,category,month,year' }
    )
    .select()
    .single()

  if (error) throw error
  return data as Budget
}

export async function deleteBudget(id: string): Promise<void> {
  const { error } = await supabase.from('budgets').delete().eq('id', id)
  if (error) throw error
}
