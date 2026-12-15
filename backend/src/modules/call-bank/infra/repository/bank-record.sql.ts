/** Locks one free row: due retries first, then new rows; SKIP LOCKED keeps two callers apart (27.05). */
export const PICK_NEXT_SQL = `
UPDATE call_bank_record r
SET locked_by_user_id = $2, locked_until = $3
WHERE r.id = (
  SELECT c.id FROM call_bank_record c
  JOIN call_list l ON l.id = c.list_id AND l.deleted_at IS NULL AND NOT l.is_archived
  WHERE c.tenant_id = $1 AND c.deleted_at IS NULL AND c.status = 'active'
    AND ($4::uuid IS NULL OR c.list_id = $4::uuid)
    AND (c.locked_until IS NULL OR c.locked_until < $5)
    AND (c.next_call_at IS NULL OR c.next_call_at <= $5)
  ORDER BY c.next_call_at ASC NULLS LAST, c.created_at ASC
  LIMIT 1
  FOR UPDATE OF c SKIP LOCKED
)
RETURNING r.id`;

/** Pool to active, oldest first, in one statement (27.02). */
export const ACTIVATE_SQL = `
WITH picked AS (
  SELECT id FROM call_bank_record
  WHERE tenant_id = $1 AND list_id = $2 AND status = 'pool' AND deleted_at IS NULL
  ORDER BY created_at ASC
  LIMIT $3
  FOR UPDATE SKIP LOCKED
), moved AS (
  UPDATE call_bank_record r SET status = 'active', next_call_at = NULL
  FROM picked WHERE r.id = picked.id
  RETURNING 1
)
SELECT COUNT(*)::int AS total FROM moved`;

/** Called rows come back for the new round (27.09). */
export const RECHARGE_SQL = `
WITH moved AS (
  UPDATE call_bank_record SET status = 'active', round = $3, next_call_at = NULL
  WHERE tenant_id = $1 AND list_id = $2 AND status = 'called' AND deleted_at IS NULL
  RETURNING 1
)
SELECT COUNT(*)::int AS total FROM moved`;

export const STATS_SQL = `
SELECT status,
  COUNT(*)::int AS total,
  (COUNT(*) FILTER (WHERE attempts > 0))::int AS "everCalled",
  (COUNT(*) FILTER (WHERE status = 'active' AND last_called_at IS NULL))::int AS "notCalled"
FROM call_bank_record
WHERE tenant_id = $1 AND list_id = $2 AND deleted_at IS NULL
GROUP BY status`;
