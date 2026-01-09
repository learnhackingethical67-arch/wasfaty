import { Router } from 'express'
import { query } from '../db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth)

router.get('/', async (_req, res) => {
  try {
    const rows = await query('SELECT * FROM drugs ORDER BY name')
    res.json(rows)
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }) }
})

router.post('/', requireRole('admin'), async (req, res) => {
  try {
    const { name, dosage_form, strength } = req.body
    if (!name) return res.status(400).json({ error: 'invalid' })
    const r = await query('INSERT INTO drugs (name, dosage_form, strength) VALUES (?, ?, ?)', [name, dosage_form || null, strength || null])
    res.json({ id: r.insertId })
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }) }
})

export default router