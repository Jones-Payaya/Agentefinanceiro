-- Migration 003 — Parcelas

CREATE TABLE public.installments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  description TEXT NOT NULL,
  store TEXT,
  total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount > 0),
  total_installments INTEGER NOT NULL CHECK (total_installments >= 2),
  paid_installments INTEGER NOT NULL DEFAULT 0,
  due_day INTEGER NOT NULL CHECK (due_day BETWEEN 1 AND 31),
  category TEXT NOT NULL DEFAULT 'shopping',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paid', 'late')),
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  installment_amount NUMERIC(12, 2) GENERATED ALWAYS AS
    (ROUND(total_amount / total_installments, 2)) STORED,
  remaining_amount NUMERIC(12, 2) GENERATED ALWAYS AS
    (ROUND(total_amount - (total_amount / total_installments * paid_installments), 2)) STORED
);

ALTER TABLE public.installments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "installments: user owns own rows" ON public.installments
  FOR ALL USING (auth.uid() = user_id);

-- Trigger: atualiza status automaticamente
CREATE OR REPLACE FUNCTION update_installment_status()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.paid_installments >= NEW.total_installments THEN
    NEW.status = 'paid';
  END IF;
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER installments_status_trigger
  BEFORE UPDATE ON public.installments
  FOR EACH ROW EXECUTE FUNCTION update_installment_status();
