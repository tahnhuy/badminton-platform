import { pool } from '../db';

/** Read-only follow-up after migration; prints IDs and counts, never contact details. */
async function auditLocations() {
  const result = await pool.query(`
    SELECT 'facilities' AS resource, id, province_code, ward_code FROM facilities WHERE deleted_at IS NULL AND ward_code IS NULL
    UNION ALL
    SELECT 'owner_requests', id, province_code, ward_code FROM owner_partnership_requests WHERE ward_code IS NULL
    UNION ALL
    SELECT 'external_courts', id, external_court_province_code, external_court_ward_code FROM matchmaking_requests
      WHERE external_court_name IS NOT NULL AND external_court_ward_code IS NULL
    ORDER BY resource, id
  `);
  const reviews = await pool.query(`SELECT id, facility_id FROM court_owner_reviews
    WHERE kind='ADDRESS_CHANGE' AND status='PENDING' AND NOT (submitted_values ? 'wardCode') ORDER BY id`);
  console.log(JSON.stringify({
    needsConfirmation: result.rows.map(row => ({ resource: row.resource, id: Number(row.id), reason: row.province_code ? 'CURRENT_WARD_REQUIRED' : 'PROVINCE_AND_WARD_REQUIRED' })),
    historicalPendingAddressReviews: reviews.rows,
    total: result.rowCount,
  }, null, 2));
}
auditLocations().catch(() => { console.error('Không thể kiểm tra danh mục địa chỉ.'); process.exitCode = 1; }).finally(() => pool.end());
