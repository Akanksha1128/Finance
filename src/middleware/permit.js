import { fail } from '../helpers/envelope.js'

/**
 * Higher-order middleware: restricts access to the listed roles.
 * Usage: permit('ADMIN', 'ANALYST')
 */
const permit = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return fail(res, 'Access denied: your role lacks this privilege', 403)
    }
    next()
  }
}

export default permit
