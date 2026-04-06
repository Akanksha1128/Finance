import { Router } from 'express'
import * as handler from './analytics.handler.js'
import verifySession from '../../middleware/verifySession.js'
import permit from '../../middleware/permit.js'

const router = Router()

/**
 * @swagger
 * tags:
 *   name: Analytics
 *   description: Aggregated insights, trends, and platform metrics
 */

/**
 * @swagger
 * /v1/analytics/snapshot:
 *   get:
 *     summary: Financial snapshot — totals, net balance, recent activity
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Snapshot generated
 */
router.get('/snapshot', verifySession, permit('ADMIN', 'ANALYST', 'VIEWER'), handler.handleSnapshot)

/**
 * @swagger
 * /v1/analytics/categories:
 *   get:
 *     summary: Income and expense totals grouped by category
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Category breakdown ready
 */
router.get(
  '/categories',
  verifySession,
  permit('ADMIN', 'ANALYST'),
  handler.handleCategoryBreakdown,
)

/**
 * @swagger
 * /v1/analytics/trends:
 *   get:
 *     summary: Monthly income and expense trend lines
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Trend data compiled
 */
router.get('/trends', verifySession, permit('ADMIN', 'ANALYST'), handler.handleMonthlyTrends)

/**
 * @swagger
 * /v1/analytics/platform:
 *   get:
 *     summary: Platform-wide user stats and recent audit trail — admin only
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Platform statistics loaded
 *       403:
 *         description: Admin privilege required
 */
router.get('/platform', verifySession, permit('ADMIN'), handler.handlePlatformStats)

export default router
