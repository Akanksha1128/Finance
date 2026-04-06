import jwt from 'jsonwebtoken'
import db from '../config/prisma.js'
import { fail } from '../helpers/envelope.js'

/**
 * Middleware: extracts and validates the JWT from the Authorization header,
 * then attaches the full user record to `req.user`.
 */
const verifySession = async (req, res, next) => {
  const header = req.headers.authorization

  if (!header || !header.startsWith('Bearer ')) {
    return fail(res, 'Session required — provide a valid bearer token', 401)
  }

  const token = header.split(' ')[1]

  try {
    const claims = jwt.verify(token, process.env.JWT_SECRET)
    const account = await db.user.findUnique({ where: { id: claims.id } })

    if (!account || !account.isActive) {
      return fail(res, 'Session invalid — account not found or suspended', 401)
    }

    req.user = account
    next()
  } catch {
    return fail(res, 'Session expired or malformed token', 401)
  }
}

export default verifySession
