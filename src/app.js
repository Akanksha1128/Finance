import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import swaggerUi from 'swagger-ui-express'
import spec from './config/openapi.js'
import handleErrors from './middleware/handleErrors.js'

import identityRoutes from './domains/identity/identity.routes.js'
import accountsRoutes from './domains/accounts/accounts.routes.js'
import transactionsRoutes from './domains/transactions/transactions.routes.js'
import analyticsRoutes from './domains/analytics/analytics.routes.js'

const app = express()

// ---------- Core middleware ----------
app.use(cors({ origin: process.env.ALLOWED_ORIGIN, credentials: true }))
app.use(express.json())

// ---------- Rate limiting ----------
const globalThrottle = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { ok: false, err: 'Rate limit exceeded — slow down and retry shortly.' },
  standardHeaders: true,
  legacyHeaders: false,
})

const identityThrottle = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { ok: false, err: 'Too many authentication attempts — try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
})

app.use(globalThrottle)
app.use('/v1/identity/signin', identityThrottle)
app.use('/v1/identity/signup', identityThrottle)

// ---------- API docs ----------
app.use('/v1/docs', swaggerUi.serve, swaggerUi.setup(spec))

// ---------- Domain routes ----------
app.use('/v1/identity', identityRoutes)
app.use('/v1/accounts', accountsRoutes)
app.use('/v1/transactions', transactionsRoutes)
app.use('/v1/analytics', analyticsRoutes)

// ---------- Health probe ----------
app.get('/v1/health', (_req, res) => {
  res.json({ ok: true, msg: 'Ledgr API is operational' })
})

// ---------- Error boundary ----------
app.use(handleErrors)

export default app
