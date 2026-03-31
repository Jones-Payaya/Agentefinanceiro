import { supabase, getUserId } from './supabase'
import type { Boleto } from '../types'

export async function getBoletos(): Promise<Boleto[]> {
  const { data, error } = await supabase
    .from('boletos')
    .select('*')
    .order('due_date', { ascending: true })

  if (error) throw error
  return data as Boleto[]
}

export async function getBoletosByStatus(
  status: 'pending' | 'paid' | 'overdue'
): Promise<Boleto[]> {
  const { data, error } = await supabase
    .from('boletos')
    .select('*')
    .eq('status', status)
    .order('due_date', { ascending: true })

  if (error) throw error
  return data as Boleto[]
}

export interface CreateBoletoInput {
  name: string
  amount: number
  due_date: string
  type?: Boleto['type']
  recurrence?: Boleto['recurrence']
  notes?: string
}

export async function createBoleto(input: CreateBoletoInput): Promise<Boleto> {
  const user_id = await getUserId()
  const { data, error } = await supabase
    .from('boletos')
    .insert({
      user_id,
      name: input.name,
      amount: input.amount,
      due_date: input.due_date,
      type: input.type ?? 'other',
      recurrence: input.recurrence ?? 'once',
      notes: input.notes ?? null,
    })
    .select()
    .single()

  if (error) throw error
  return data as Boleto
}

export async function markBoletoPaid(id: string): Promise<Boleto> {
  const { data, error } = await supabase
    .from('boletos')
    .update({ status: 'paid', paid_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Boleto
}

export async function deleteBoleto(id: string): Promise<void> {
  const { error } = await supabase.from('boletos').delete().eq('id', id)
  if (error) throw error
}
