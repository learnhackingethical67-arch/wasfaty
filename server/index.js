import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/auth.js'
import statsRoutes from './routes/stats.js'
import patientRoutes from './routes/patients.js'
import pharmacyRoutes from './routes/pharmacies.js'
import drugRoutes from './routes/drugs.js'
import prescriptionRoutes from './routes/prescriptions.js'
import pdfRoutes from './routes/pdf.js'
import userRoutes from './routes/users.js'
import fs from 'fs'
import { query } from './db.js'

dotenv.config()

process.on('unhandledRejection', (reason) => { try { console.error(reason) } catch {} })
process.on('uncaughtException', (err) => { try { console.error(err) } catch {} })

const app = express()
app.use(cors())
app.use(express.json())

try {
  const sql = fs.readFileSync(new URL('./schema.sql', import.meta.url))
  const statements = sql.toString().split(/;\s*\n/).filter(s => s.trim())
  for (const s of statements) {
    await query(s)
  }
  const dbName = process.env.DB_NAME || 'wasfaty'
  const col = await query('SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?', [dbName, 'users', 'active'])
  if (!col.length) {
    await query('ALTER TABLE users ADD COLUMN active TINYINT DEFAULT 1')
  }
  const checks = [
    { table: 'pharmacies', column: 'address', ddl: 'ALTER TABLE pharmacies ADD COLUMN address VARCHAR(255) NULL' },
    { table: 'pharmacies', column: 'phone', ddl: 'ALTER TABLE pharmacies ADD COLUMN phone VARCHAR(50) NULL' },
    { table: 'pharmacies', column: 'email', ddl: 'ALTER TABLE pharmacies ADD COLUMN email VARCHAR(255) NULL' },
  ]
  for (const c of checks) {
    const exists = await query('SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?', [dbName, c.table, c.column])
    if (!exists.length) {
      await query(c.ddl)
    }
  }
} catch (e) { console.error(e) }

app.use('/auth', authRoutes)
app.use('/stats', statsRoutes)
app.use('/patients', patientRoutes)
app.use('/pharmacies', pharmacyRoutes)
app.use('/drugs', drugRoutes)
app.use('/prescriptions', prescriptionRoutes)
app.use('/pdf', pdfRoutes)
app.use('/users', userRoutes)

const port = Number(process.env.API_PORT || 4000)
app.listen(port, () => {})

app.use((err, _req, res, _next) => {
  try { console.error(err) } catch {}
  res.status(500).json({ error: 'server' })
})