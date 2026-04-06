import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import db from '../../config/prisma.js'

/**
 * Mint a signed JWT containing the user's ID and role.
 */
const mintToken = (account) => {
  return jwt.sign(
    { id: account.id, role: account.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN },
  )
}

/**
 * Register a brand new account.
 */
export const signup = async ({ name, email, password, role }) => {
  const duplicate = await db.user.findUnique({ where: { email } })

  if (duplicate) {
    const err = new Error('An account with this email already exists')
    err.statusCode = 409
    throw err
  }

  const hashedPw = await bcrypt.hash(password, 10)

  const account = await db.user.create({
    data: { name, email, password: hashedPw, role: role || 'VIEWER' },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  })

  const token = mintToken(account)
  return { account, token }
}

/**
 * Authenticate with email + password, returns the account and a JWT.
 */
export const signin = async ({ email, password }) => {
  const account = await db.user.findUnique({ where: { email } })

  if (!account || !account.isActive) {
    const err = new Error('Credentials invalid or account suspended')
    err.statusCode = 401
    throw err
  }

  const valid = await bcrypt.compare(password, account.password)
  if (!valid) {
    const err = new Error('Credentials invalid')
    err.statusCode = 401
    throw err
  }

  const token = mintToken(account)
  const { password: _pw, ...safeAccount } = account
  return { account: safeAccount, token }
}

/**
 * Retrieve the currently authenticated user's profile.
 */
export const whoami = async (accountId) => {
  const account = await db.user.findUnique({
    where: { id: accountId },
    select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
  })

  if (!account) {
    const err = new Error('Account does not exist')
    err.statusCode = 404
    throw err
  }

  return account
}
