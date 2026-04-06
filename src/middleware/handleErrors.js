import { fail } from '../helpers/envelope.js'

/**
 * Catch-all error handler — normalises Zod, Prisma, and application
 * errors into a consistent envelope and logs to stderr.
 */
const handleErrors = (err, _req, res, _next) => {
  console.error(`[ERR] ${err.message}`)

  // Zod validation failures
  if (err.name === 'ZodError') {
    const issues = err.errors.map((e) => ({
      path: e.path.join('.'),
      reason: e.message,
    }))
    return fail(res, 'Input validation failed', 422, issues)
  }

  // Prisma unique constraint violation
  if (err.code === 'P2002') {
    return fail(res, 'Duplicate entry — a record with this value already exists', 409)
  }

  // Prisma record not found
  if (err.code === 'P2025') {
    return fail(res, 'Requested resource does not exist', 404)
  }

  return fail(res, err.message || 'Unexpected server error', err.statusCode || 500)
}

export default handleErrors
