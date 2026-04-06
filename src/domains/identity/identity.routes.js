import { Router } from 'express'
import * as handler from './identity.handler.js'
import verifySession from '../../middleware/verifySession.js'

const router = Router()

/**
 * @swagger
 * tags:
 *   name: Identity
 *   description: Account registration, authentication, and profile
 */

/**
 * @swagger
 * /v1/identity/signup:
 *   post:
 *     summary: Create a new account
 *     tags: [Identity]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [VIEWER, ANALYST, ADMIN]
 *     responses:
 *       201:
 *         description: Account created
 *       409:
 *         description: Email already taken
 */
router.post('/signup', handler.handleSignup)

/**
 * @swagger
 * /v1/identity/signin:
 *   post:
 *     summary: Authenticate and receive a JWT
 *     tags: [Identity]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Signed in
 *       401:
 *         description: Bad credentials
 */
router.post('/signin', handler.handleSignin)

/**
 * @swagger
 * /v1/identity/whoami:
 *   get:
 *     summary: Retrieve the current user's profile
 *     tags: [Identity]
 *     responses:
 *       200:
 *         description: Profile retrieved
 *       401:
 *         description: Not authenticated
 */
router.get('/whoami', verifySession, handler.handleWhoami)

export default router
