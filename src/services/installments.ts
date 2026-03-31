import { supabase, getUserId } from './supabase'
import type { Installment } from '../types'

export async function getInstallments(
  status?: 'active' | 'paid' | 'late'
): Promise<Installment[]> {
  let query = supabase
    .from('installments')
    .select('*')
    .order('updated_at', { ascending: false })

  if (status) {
    query = query.eq('status', status)
  }

  const { data, error } = await query
  if (error) throw error
  return data as Installment[]
}

export async function getActiveInstallments(): Promise<Installment[]> {
  return getInstallments('active')
}

export interface CreateInstallmentInput {
  description: string
  store?: string
  total_amount: number
  total_installments: number
  paid_installments?: number
  due_day: number
  category?: string
  start_date?: string
}

export async function createInstallment(
  input: CreateInstallmentInput
): Promise<Installment> {
  const user_id = await getUserId()
  const { data, error } = await supabase
    .from('installments')
    .insert({
      user_id,
      description: input.description,
      store: input.store ?? null,
      total_amount: input.total_amount,
      total_installments: input.total_installments,
      paid_installments: input.paid_installments ?? 0,
      due_day: input.due_day,
      category: input.category ?? 'shopping',
      start_date: input.start_date ?? new Date().toISOString().split('T')[0],
    })
    .select()
    .single()

  if (error) throw error
  return data as Installment
}

export async function registerPayment(id: string): Promise<Installment> {
  const { data: current, error: fetchError } = await supabase
    .from('installments')
    .select('paid_installments')
    .eq('id', id)
    .single()

  if (fetchError) throw fetchError

  const { data, error } = await supabase
    .from('installments')
    .update({ paid_installments: (current as { paid_installments: number }).paid_installments + 1 })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Installment
}

export async function deleteInstallment(id: string): Promise<void> {
  const { error } = await supabase.from('installments').delete().eq('id', id)
  if (error) throw error
}
