import { Router } from 'express'
import * as handler from './accounts.handler.js'
import verifySession from '../../middleware/verifySession.js'
import permit from '../../middleware/permit.js'

const router = Router()

/**
 * @swagger
 * tags:
 *   name: Accounts
 *   description: User account administration — admin only
 */

/**
 * @swagger
 * /v1/accounts:
 *   get:
 *     summary: List all accounts with pagination and filters
 *     tags: [Accounts]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [VIEWER, ANALYST, ADMIN]
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: Accounts retrieved
 *       403:
 *         description: Access denied
 */
router.get('/', verifySession, permit('ADMIN'), handler.handleList)

/**
 * @swagger
 * /v1/accounts/{id}:
 *   get:
 *     summary: Fetch a single account by ID
 *     tags: [Accounts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Account retrieved
 *       404:
 *         description: Not found
 */
router.get('/:id', verifySession, permit('ADMIN'), handler.handleFind)

/**
 * @swagger
 * /v1/accounts/{id}:
 *   patch:
 *     summary: Patch an account's name, email, or role
 *     tags: [Accounts]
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
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [VIEWER, ANALYST, ADMIN]
 *     responses:
 *       200:
 *         description: Account updated
 */
router.patch('/:id', verifySession, permit('ADMIN'), handler.handlePatch)

/**
 * @swagger
 * /v1/accounts/{id}/flip-status:
 *   patch:
 *     summary: Toggle an account between active and suspended
 *     tags: [Accounts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Account status toggled
 */
router.patch('/:id/flip-status', verifySession, permit('ADMIN'), handler.handleFlipStatus)

/**
 * @swagger
 * /v1/accounts/{id}:
 *   delete:
 *     summary: Permanently remove an account
 *     tags: [Accounts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Account removed
 */
router.delete('/:id', verifySession, permit('ADMIN'), handler.handleRemove)

export default router
