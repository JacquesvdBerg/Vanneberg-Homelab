CREATE TYPE invoice_status AS ENUM (
  'draft',
  'pending_approval',
  'sent',
  'paid',
  'overdue',
  'cancelled'
);

CREATE TABLE hosting_clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text NOT NULL,
  company text,
  hosting_plan text,
  monthly_amount numeric(10, 2) NOT NULL,
  billing_day integer NOT NULL DEFAULT 1 CHECK (billing_day >= 1 AND billing_day <= 28),
  notes text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES hosting_clients(id) ON DELETE CASCADE,
  period text NOT NULL,
  amount numeric(10, 2) NOT NULL,
  status invoice_status NOT NULL DEFAULT 'draft',
  due_date date,
  sent_at timestamptz,
  paid_at timestamptz,
  email_approval_id uuid REFERENCES email_approvals(id) ON DELETE SET NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (client_id, period)
);

CREATE INDEX idx_hosting_clients_user_id ON hosting_clients(user_id);
CREATE INDEX idx_hosting_clients_active ON hosting_clients(active);
CREATE INDEX idx_invoices_user_id ON invoices(user_id);
CREATE INDEX idx_invoices_client_id ON invoices(client_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_period ON invoices(period);

CREATE TRIGGER hosting_clients_updated_at BEFORE UPDATE ON hosting_clients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER invoices_updated_at BEFORE UPDATE ON invoices
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE hosting_clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own hosting clients"
  ON hosting_clients FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own invoices"
  ON invoices FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
