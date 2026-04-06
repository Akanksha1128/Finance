import db from '../../config/prisma.js'

/**
 * High-level financial snapshot: income, expenses, net, recent activity.
 */
export const snapshot = async (callerId, callerRole) => {
  const scope = {
    deletedAt: null,
    ...(callerRole === 'VIEWER' ? { createdById: callerId } : {}),
  }

  const [incomeAgg, expenseAgg, latestEntries] = await Promise.all([
    db.financialRecord.aggregate({
      where: { ...scope, type: 'INCOME' },
      _sum: { amount: true },
      _count: true,
    }),
    db.financialRecord.aggregate({
      where: { ...scope, type: 'EXPENSE' },
      _sum: { amount: true },
      _count: true,
    }),
    db.financialRecord.findMany({
      where: scope,
      orderBy: { date: 'desc' },
      take: 5,
      select: {
        id: true,
        amount: true,
        type: true,
        category: true,
        date: true,
        notes: true,
      },
    }),
  ])

  const totalIncome = incomeAgg._sum.amount || 0
  const totalExpenses = expenseAgg._sum.amount || 0

  return {
    totalIncome,
    totalExpenses,
    netBalance: totalIncome - totalExpenses,
    totalRecords: incomeAgg._count + expenseAgg._count,
    recentActivity: latestEntries,
  }
}

/**
 * Group totals by category, split into income vs expense.
 */
export const categoryBreakdown = async (callerId, callerRole) => {
  const scope = {
    deletedAt: null,
    ...(callerRole === 'VIEWER' ? { createdById: callerId } : {}),
  }

  const grouped = await db.financialRecord.groupBy({
    by: ['category', 'type'],
    where: scope,
    _sum: { amount: true },
    _count: true,
    orderBy: { _sum: { amount: 'desc' } },
  })

  const map = {}
  grouped.forEach(({ category, type, _sum, _count }) => {
    if (!map[category]) {
      map[category] = { category, income: 0, expense: 0, total: 0, count: 0 }
    }
    if (type === 'INCOME') map[category].income += _sum.amount || 0
    if (type === 'EXPENSE') map[category].expense += _sum.amount || 0
    map[category].total += _sum.amount || 0
    map[category].count += _count
  })

  return Object.values(map)
}

/**
 * Monthly trend lines for income and expense over time.
 */
export const monthlyTrends = async (callerId, callerRole) => {
  const scope = {
    deletedAt: null,
    ...(callerRole === 'VIEWER' ? { createdById: callerId } : {}),
  }

  const rows = await db.financialRecord.findMany({
    where: scope,
    select: { amount: true, type: true, date: true },
    orderBy: { date: 'asc' },
  })

  const buckets = {}
  rows.forEach(({ amount, type, date }) => {
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    if (!buckets[key]) {
      buckets[key] = { month: key, income: 0, expense: 0, net: 0 }
    }
    if (type === 'INCOME') buckets[key].income += amount
    if (type === 'EXPENSE') buckets[key].expense += amount
    buckets[key].net = buckets[key].income - buckets[key].expense
  })

  return Object.values(buckets)
}

/**
 * Platform-wide statistics visible only to admins.
 */
export const platformStats = async () => {
  const [totalAccounts, activeAccounts, roleCounts, auditTrail] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { isActive: true } }),
    db.user.groupBy({ by: ['role'], _count: true }),
    db.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        performedBy: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    }),
  ])

  return {
    totalAccounts,
    activeAccounts,
    suspendedAccounts: totalAccounts - activeAccounts,
    roleCounts: roleCounts.map(({ role, _count }) => ({ role, count: _count })),
    recentAuditTrail: auditTrail,
  }
}
