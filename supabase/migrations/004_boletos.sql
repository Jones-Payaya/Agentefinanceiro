-- Migration 004 — Boletos e contas fixas

CREATE TABLE public.boletos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  due_date DATE NOT NULL,
  type TEXT NOT NULL DEFAULT 'other' CHECK (type IN (
    'utility', 'internet', 'rent', 'subscription', 'health', 'other'
  )),
  recurrence TEXT NOT NULL DEFAULT 'once' CHECK (recurrence IN ('once', 'monthly')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue')),
  paid_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_boletos_user_due ON public.boletos(user_id, due_date);

ALTER TABLE public.boletos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "boletos: user owns own rows" ON public.boletos
  FOR ALL USING (auth.uid() = user_id);
