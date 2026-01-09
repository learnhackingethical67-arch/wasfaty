import { Router } from 'express'
import { query } from '../db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth)

router.get('/', async (_req, res) => {
  try {
    const rows = await query('SELECT * FROM pharmacies ORDER BY name')
    res.json(rows)
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }) }
})

router.post('/', requireRole('admin','doctor'), async (req, res) => {
  try {
    const { name, address, phone, email } = req.body
    if (!name) return res.status(400).json({ error: 'invalid' })
    const r = await query('INSERT INTO pharmacies (name, address, phone, email) VALUES (?, ?, ?, ?)', [name, address || null, phone || null, email || null])
    res.json({ id: r.insertId })
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }) }
})

export default router