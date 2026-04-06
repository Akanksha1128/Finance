import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'

const { Pool } = pg

const connectionPool = new Pool({ connectionString: process.env.DATABASE_URL })
const pgAdapter = new PrismaPg(connectionPool)

const db = new PrismaClient({ adapter: pgAdapter })

export default db
