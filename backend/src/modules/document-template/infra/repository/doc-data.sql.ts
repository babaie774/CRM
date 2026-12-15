/**
 * Read-only statements over tenant, finance_settings, contact, invoice,
 * invoice_item and recurring_contract. $1 is always the request tenant; an
 * owner filter, when given, keeps an agent to their own rows.
 */
export const BUSINESS_SQL = `
  SELECT t.name, f.legal_name, f.economic_code, f.national_id, f.phone, f.address
  FROM tenant t
  LEFT JOIN finance_settings f ON f.tenant_id = t.id AND f.deleted_at IS NULL
  WHERE t.id = $1`;

export const CONTACT_SQL = `
  SELECT name, primary_phone, national_id, emails, city, address
  FROM contact
  WHERE tenant_id = $1 AND id = $2 AND deleted_at IS NULL
    AND ($3::uuid IS NULL OR owner_user_id = $3)`;

export const INVOICE_SQL = `
  SELECT id, kind, number, contact_id, issue_date, due_date, subtotal,
         discount_total, tax_total, total, paid_total, notes
  FROM invoice
  WHERE tenant_id = $1 AND id = $2 AND deleted_at IS NULL
    AND ($3::uuid IS NULL OR owner_user_id = $3)`;

export const INVOICE_ITEMS_SQL = `
  SELECT description, quantity, unit_price, discount_amount, tax_amount, line_total
  FROM invoice_item
  WHERE tenant_id = $1 AND invoice_id = $2 AND deleted_at IS NULL
  ORDER BY position`;

export const CONTRACT_SQL = `
  SELECT id, title, contact_id, period, start_date, end_date, notes, lines
  FROM recurring_contract
  WHERE tenant_id = $1 AND id = $2 AND deleted_at IS NULL
    AND ($3::uuid IS NULL OR owner_user_id = $3)`;
