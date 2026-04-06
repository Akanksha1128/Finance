import { Router } from 'express'
import * as handler from './transactions.handler.js'
import verifySession from '../../middleware/verifySession.js'
import permit from '../../middleware/permit.js'

const router = Router()

/**
 * @swagger
 * tags:
 *   name: Transactions
 *   description: Ledger entry management (income / expense)
 */

/**
 * @swagger
 * /v1/transactions:
 *   post:
 *     summary: Record a new ledger entry
 *     tags: [Transactions]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, type, category, date]
 *             properties:
 *               amount:
 *                 type: number
 *               type:
 *                 type: string
 *                 enum: [INCOME, EXPENSE]
 *               category:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Entry created
 *       403:
 *         description: Access denied
 */
router.post('/', verifySession, permit('ADMIN'), handler.handleCreate)

/**
 * @swagger
 * /v1/transactions:
 *   get:
 *     summary: Query ledger entries with filters, search, and pagination
 *     tags: [Transactions]
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [INCOME, EXPENSE]
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Full-text search across category and notes
 *     responses:
 *       200:
 *         description: Entries retrieved
 */
router.get('/', verifySession, permit('ADMIN', 'ANALYST', 'VIEWER'), handler.handleQuery)

/**
 * @swagger
 * /v1/transactions/{id}:
 *   get:
 *     summary: Retrieve a single entry by ID
 *     tags: [Transactions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Entry retrieved
 *       404:
 *         description: Not found
 */
router.get('/:id', verifySession, permit('ADMIN', 'ANALYST', 'VIEWER'), handler.handleFind)

/**
 * @swagger
 * /v1/transactions/{id}:
 *   patch:
 *     summary: Modify an existing ledger entry
 *     tags: [Transactions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: number
 *               type:
 *                 type: string
 *                 enum: [INCOME, EXPENSE]
 *               category:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Entry updated
 */
router.patch('/:id', verifySession, permit('ADMIN'), handler.handlePatch)

/**
 * @swagger
 * /v1/transactions/{id}:
 *   delete:
 *     summary: Soft-archive a ledger entry
 *     tags: [Transactions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Entry archived
 *       403:
 *         description: Admin only
 */
router.delete('/:id', verifySession, permit('ADMIN'), handler.handleArchive)

export default router
