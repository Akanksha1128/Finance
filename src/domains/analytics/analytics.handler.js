import * as analyticsProvider from './analytics.provider.js'
import { ok } from '../../helpers/envelope.js'

export const handleSnapshot = async (req, res, next) => {
  try {
    const data = await analyticsProvider.snapshot(req.user.id, req.user.role)
    return ok(res, data, 'Snapshot generated')
  } catch (err) {
    next(err)
  }
}

export const handleCategoryBreakdown = async (req, res, next) => {
  try {
    const data = await analyticsProvider.categoryBreakdown(req.user.id, req.user.role)
    return ok(res, data, 'Category breakdown ready')
  } catch (err) {
    next(err)
  }
}

export const handleMonthlyTrends = async (req, res, next) => {
  try {
    const data = await analyticsProvider.monthlyTrends(req.user.id, req.user.role)
    return ok(res, data, 'Trend data compiled')
  } catch (err) {
    next(err)
  }
}

export const handlePlatformStats = async (req, res, next) => {
  try {
    const data = await analyticsProvider.platformStats()
    return ok(res, data, 'Platform statistics loaded')
  } catch (err) {
    next(err)
  }
}
