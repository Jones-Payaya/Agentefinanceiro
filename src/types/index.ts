export type Category =
  | 'food' | 'transport' | 'health' | 'leisure'
  | 'education' | 'shopping' | 'utilities' | 'income' | 'other';

export type TransactionType = 'income' | 'expense';
export type InstallmentStatus = 'active' | 'paid' | 'late';
export type BoletoStatus = 'pending' | 'paid' | 'overdue';
export type BoletoType = 'utility' | 'internet' | 'rent' | 'subscription' | 'health' | 'other';
export type Recurrence = 'once' | 'monthly';
export type Plan = 'free' | 'pro';

export interface Profile {
  id: string;
  name: string;
  avatar_url?: string;
  plan: Plan;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: Category;
  source?: string;
  date: string;
  notes?: string;
  created_via: 'manual' | 'chat';
  created_at: string;
}

export interface Installment {
  id: string;
  user_id: string;
  description: string;
  store?: string;
  total_amount: number;
  total_installments: number;
  paid_installments: number;
  due_day: number;
  category: string;
  status: InstallmentStatus;
  start_date: string;
  installment_amount: number;
  remaining_amount: number;
  created_at: string;
}

export interface Boleto {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  due_date: string;
  type: BoletoType;
  recurrence: Recurrence;
  status: BoletoStatus;
  paid_at?: string;
  notes?: string;
  created_at: string;
}

export interface Budget {
  id: string;
  user_id: string;
  category: Category;
  monthly_limit: number;
  month: number;
  year: number;
}

export interface ParsedTransaction {
  description: string;
  amount: number;
  type: TransactionType;
  category: Category;
  source?: string;
  date: string;
  confidence: 'high' | 'medium' | 'low';
}

export interface MonthSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  byCategory: Record<Category, number>;
  topSources: Array<{ source: string; total: number; count: number }>;
  installmentsTotal: number;
  boletosOverdue: number;
}
