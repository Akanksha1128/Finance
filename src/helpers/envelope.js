/**
 * Standardised response envelope — every API reply uses this shape.
 *
 * Success → { ok: true, msg, payload }
 * Failure → { ok: false, err, issues }
 */

export const ok = (res, payload, msg = 'Done', status = 200) => {
  return res.status(status).json({ ok: true, msg, payload })
}

export const fail = (res, err, status = 400, issues = []) => {
  return res.status(status).json({ ok: false, err, issues })
}
