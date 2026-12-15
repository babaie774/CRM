/**
 * Read-only statements over call_record, lead, deal, contact, activity and
 * task. $1 is always the request tenant; an owner filter, when given, keeps an
 * agent to their own rows.
 */
export const CALL_SQL = `
  SELECT id, user_id, contact_id, lead_id, customer_number, recording_url, started_at
  FROM call_record
  WHERE tenant_id = $1 AND id = $2 AND deleted_at IS NULL
    AND ($3::uuid IS NULL OR user_id = $3)`;

export const LEAD_SQL = `
  SELECT l.id, l.owner_user_id, l.contact_id, c.name AS contact_name, l.status,
         l.topic, l.need, l.source, l.readiness
  FROM lead l JOIN contact c ON c.id = l.contact_id
  WHERE l.tenant_id = $1 AND l.id = $2 AND l.deleted_at IS NULL
    AND ($3::uuid IS NULL OR l.owner_user_id = $3)`;

export const DEAL_SQL = `
  SELECT d.id, d.owner_user_id, d.contact_id, c.name AS contact_name, d.title,
         d.value, s.name AS stage_name, d.status
  FROM deal d
  JOIN contact c ON c.id = d.contact_id
  JOIN pipeline_stage s ON s.id = d.stage_id
  WHERE d.tenant_id = $1 AND d.id = $2 AND d.deleted_at IS NULL
    AND ($3::uuid IS NULL OR d.owner_user_id = $3)`;

export const ACTIVITY_SQL = `
  SELECT type, COALESCE(subject, '') AS subject, COALESCE(body, '') AS body, occurred_at
  FROM activity
  WHERE tenant_id = $1 AND contact_id = $2 AND deleted_at IS NULL
  ORDER BY occurred_at DESC
  LIMIT $3`;

/** Figures per owner for two periods: $2..$3 now, $4..$5 before. */
export const METRICS_SQL = `
  WITH lead_rows AS (
    SELECT owner_user_id AS user_id,
      COUNT(*) FILTER (WHERE created_at >= $2 AND created_at < $3) AS leads,
      COUNT(*) FILTER (WHERE created_at >= $4 AND created_at < $5) AS leads_prev,
      COUNT(*) FILTER (WHERE status = 'converted' AND closed_at >= $2 AND closed_at < $3) AS won,
      COUNT(*) FILTER (WHERE status = 'converted' AND closed_at >= $4 AND closed_at < $5) AS won_prev,
      COUNT(*) FILTER (WHERE status = 'lost' AND closed_at >= $2 AND closed_at < $3) AS lost,
      COUNT(*) FILTER (WHERE status = 'lost' AND closed_at >= $4 AND closed_at < $5) AS lost_prev
    FROM lead WHERE tenant_id = $1 AND deleted_at IS NULL AND created_at >= $4 - interval '180 days'
    GROUP BY owner_user_id
  ), deal_rows AS (
    SELECT owner_user_id AS user_id,
      COUNT(*) FILTER (WHERE closed_at >= $2 AND closed_at < $3) AS deals_won,
      COUNT(*) FILTER (WHERE closed_at >= $4 AND closed_at < $5) AS deals_won_prev,
      COALESCE(SUM(value) FILTER (WHERE closed_at >= $2 AND closed_at < $3), 0) AS deal_value,
      COALESCE(SUM(value) FILTER (WHERE closed_at >= $4 AND closed_at < $5), 0) AS deal_value_prev
    FROM deal WHERE tenant_id = $1 AND deleted_at IS NULL AND status = 'won' AND closed_at >= $4
    GROUP BY owner_user_id
  ), call_rows AS (
    SELECT user_id,
      COUNT(*) FILTER (WHERE started_at >= $2 AND started_at < $3) AS calls,
      COUNT(*) FILTER (WHERE started_at >= $4 AND started_at < $5) AS calls_prev
    FROM call_record WHERE tenant_id = $1 AND deleted_at IS NULL AND started_at >= $4
    GROUP BY user_id
  ), owners AS (
    SELECT user_id FROM lead_rows UNION SELECT user_id FROM deal_rows UNION SELECT user_id FROM call_rows
  )
  SELECT o.user_id,
    COALESCE(l.leads, 0) AS leads, COALESCE(l.leads_prev, 0) AS leads_prev,
    COALESCE(l.won, 0) AS won, COALESCE(l.won_prev, 0) AS won_prev,
    COALESCE(l.lost, 0) AS lost, COALESCE(l.lost_prev, 0) AS lost_prev,
    COALESCE(d.deals_won, 0) AS deals_won, COALESCE(d.deals_won_prev, 0) AS deals_won_prev,
    COALESCE(d.deal_value, 0) AS deal_value, COALESCE(d.deal_value_prev, 0) AS deal_value_prev,
    COALESCE(c.calls, 0) AS calls, COALESCE(c.calls_prev, 0) AS calls_prev
  FROM owners o
  LEFT JOIN lead_rows l ON l.user_id IS NOT DISTINCT FROM o.user_id
  LEFT JOIN deal_rows d ON d.user_id IS NOT DISTINCT FROM o.user_id
  LEFT JOIN call_rows c ON c.user_id IS NOT DISTINCT FROM o.user_id`;

/** Open leads with the won share of closed leads from the same source ($3 = history start). */
export const LEAD_PRIORITY_SQL = `
  WITH rates AS (
    SELECT COALESCE(source, channel) AS origin,
      COUNT(*) FILTER (WHERE status = 'converted')::float
        / NULLIF(COUNT(*) FILTER (WHERE status IN ('converted', 'lost')), 0) AS rate
    FROM lead
    WHERE tenant_id = $1 AND deleted_at IS NULL AND created_at >= $3
    GROUP BY 1
  )
  SELECT l.id, c.name AS title, l.owner_user_id, r.rate AS source_rate,
    EXTRACT(DAY FROM now() - l.created_at)::int AS age_days,
    l.first_response_at IS NOT NULL AS has_response, l.readiness,
    COALESCE(l.manual_score, l.auto_score) AS score
  FROM lead l
  JOIN contact c ON c.id = l.contact_id
  LEFT JOIN rates r ON r.origin = COALESCE(l.source, l.channel)
  WHERE l.tenant_id = $1 AND l.deleted_at IS NULL
    AND l.status IN ('new', 'awaiting_call', 'responded', 'needs_review')
    AND ($2::uuid IS NULL OR l.owner_user_id = $2)
  ORDER BY l.created_at DESC
  LIMIT 500`;

export const DEAL_RISK_SQL = `
  SELECT d.id, d.title, d.owner_user_id, d.probability,
    EXTRACT(DAY FROM now() - d.last_activity_at)::int AS stale_days,
    EXTRACT(DAY FROM now() - d.stage_entered_at)::int AS stage_days,
    (d.expected_close_date IS NOT NULL AND d.expected_close_date < CURRENT_DATE) AS is_close_passed,
    (SELECT COUNT(*) FROM task t
      WHERE t.tenant_id = $1 AND t.deleted_at IS NULL AND t.status = 'open'
        AND t.due_at < now() AND t.related_type = 'deal' AND t.related_id = d.id) AS overdue_tasks
  FROM deal d
  WHERE d.tenant_id = $1 AND d.deleted_at IS NULL AND d.status = 'open'
    AND ($2::uuid IS NULL OR d.owner_user_id = $2)
  ORDER BY d.last_activity_at ASC
  LIMIT 500`;
