import db from '../../config/prisma.js'
import trackMutation from '../../middleware/trackMutation.js'

/** Fields safe to return — never expose the hashed password. */
const publicFields = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
}

/**
 * List accounts with optional role / status filters and pagination.
 */
export const listAccounts = async ({ page = 1, limit = 10, role, isActive }) => {
  const filters = {}
  if (role) filters.role = role
  if (isActive !== undefined) filters.isActive = isActive === 'true'

  const offset = (page - 1) * limit

  const [accounts, total] = await Promise.all([
    db.user.findMany({
      where: filters,
      select: publicFields,
      skip: offset,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
    }),
    db.user.count({ where: filters }),
  ])

  return {
    accounts,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  }
}

/**
 * Get a single account by its ID.
 */
export const findAccount = async (id) => {
  const account = await db.user.findUnique({
    where: { id },
    select: publicFields,
  })

  if (!account) {
    const err = new Error('Account not found')
    err.statusCode = 404
    throw err
  }

  return account
}

/**
 * Patch account fields (name, email, role).
 */
export const patchAccount = async (id, data, actorId) => {
  const existing = await db.user.findUnique({ where: { id } })
  if (!existing) {
    const err = new Error('Account not found')
    err.statusCode = 404
    throw err
  }

  const patched = await db.user.update({
    where: { id },
    data,
    select: publicFields,
  })

  await trackMutation({
    action: 'UPDATE',
    entity: 'User',
    entityId: id,
    delta: data,
    actorId,
  })

  return patched
}

/**
 * Flip the isActive flag on an account (activate ↔ suspend).
 */
export const flipStatus = async (id, actorId) => {
  const existing = await db.user.findUnique({ where: { id } })
  if (!existing) {
    const err = new Error('Account not found')
    err.statusCode = 404
    throw err
  }

  const toggled = await db.user.update({
    where: { id },
    data: { isActive: !existing.isActive },
    select: publicFields,
  })

  await trackMutation({
    action: 'UPDATE',
    entity: 'User',
    entityId: id,
    delta: { isActive: toggled.isActive },
    actorId,
  })

  return toggled
}

/**
 * Permanently remove an account.
 */
export const removeAccount = async (id, actorId) => {
  const existing = await db.user.findUnique({ where: { id } })
  if (!existing) {
    const err = new Error('Account not found')
    err.statusCode = 404
    throw err
  }

  await db.user.delete({ where: { id } })

  await trackMutation({
    action: 'DELETE',
    entity: 'User',
    entityId: id,
    delta: null,
    actorId,
  })
}
