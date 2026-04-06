import db from '../../config/prisma.js'
import trackMutation from '../../middleware/trackMutation.js'

/**
 * Insert a new ledger entry.
 */
export const insertEntry = async (data, actorId) => {
  const entry = await db.financialRecord.create({
    data: {
      ...data,
      date: new Date(data.date),
      createdById: actorId,
    },
  })

  await trackMutation({
    action: 'CREATE',
    entity: 'FinancialRecord',
    entityId: entry.id,
    delta: data,
    actorId,
  })

  return entry
}

/**
 * Query ledger entries with filters, keyword search, and pagination.
 * Viewers are scoped to their own entries.
 */
export const queryEntries = async (
  { type, category, startDate, endDate, search, page = 1, limit = 10 },
  callerRole,
  callerId,
) => {
  const filters = { deletedAt: null }

  if (type) filters.type = type
  if (category) filters.category = { contains: category, mode: 'insensitive' }

  if (startDate || endDate) {
    filters.date = {}
    if (startDate) filters.date.gte = new Date(startDate)
    if (endDate) filters.date.lte = new Date(endDate)
  }

  if (search) {
    filters.OR = [
      { category: { contains: search, mode: 'insensitive' } },
      { notes: { contains: search, mode: 'insensitive' } },
    ]
  }

  // Viewers can only see their own entries
  if (callerRole === 'VIEWER') filters.createdById = callerId

  const offset = (Number(page) - 1) * Number(limit)

  const [entries, total] = await Promise.all([
    db.financialRecord.findMany({
      where: filters,
      skip: offset,
      take: Number(limit),
      orderBy: { date: 'desc' },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
      },
    }),
    db.financialRecord.count({ where: filters }),
  ])

  return {
    entries,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  }
}

/**
 * Fetch a single entry by ID (viewers restricted to their own).
 */
export const findEntry = async (id, callerRole, callerId) => {
  const entry = await db.financialRecord.findFirst({
    where: {
      id,
      deletedAt: null,
      ...(callerRole === 'VIEWER' ? { createdById: callerId } : {}),
    },
    include: {
      createdBy: { select: { id: true, name: true, email: true } },
    },
  })

  if (!entry) {
    const err = new Error('Entry not found')
    err.statusCode = 404
    throw err
  }

  return entry
}

/**
 * Update fields on an existing entry (admin only).
 */
export const patchEntry = async (id, data, callerRole, callerId) => {
  const existing = await db.financialRecord.findFirst({
    where: { id, deletedAt: null },
  })

  if (!existing) {
    const err = new Error('Entry not found')
    err.statusCode = 404
    throw err
  }

  if (callerRole !== 'ADMIN') {
    const err = new Error('Access denied: only administrators can modify entries')
    err.statusCode = 403
    throw err
  }

  const updated = await db.financialRecord.update({
    where: { id },
    data: {
      ...data,
      ...(data.date ? { date: new Date(data.date) } : {}),
    },
  })

  await trackMutation({
    action: 'UPDATE',
    entity: 'FinancialRecord',
    entityId: id,
    delta: data,
    actorId: callerId,
  })

  return updated
}

/**
 * Soft-delete an entry by stamping deletedAt (admin only).
 */
export const archiveEntry = async (id, callerRole, callerId) => {
  const existing = await db.financialRecord.findFirst({
    where: { id, deletedAt: null },
  })

  if (!existing) {
    const err = new Error('Entry not found')
    err.statusCode = 404
    throw err
  }

  if (callerRole !== 'ADMIN') {
    const err = new Error('Access denied: only administrators can archive entries')
    err.statusCode = 403
    throw err
  }

  await db.financialRecord.update({
    where: { id },
    data: { deletedAt: new Date() },
  })

  await trackMutation({
    action: 'DELETE',
    entity: 'FinancialRecord',
    entityId: id,
    delta: null,
    actorId: callerId,
  })
}
