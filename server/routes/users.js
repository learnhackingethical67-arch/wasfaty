import { Router } from 'express'
import { query } from '../db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import bcrypt from 'bcryptjs'

const router = Router()

router.use(requireAuth)

router.get('/', requireRole('admin'), async (_req, res) => {
  try {
    const rows = await query('SELECT id, email, full_name, phone, active FROM users ORDER BY id DESC')
    res.json(rows)
  } catch { res.status(500).json({ error: 'server' }) }
})

router.patch('/:id/active', requireRole('admin'), async (req, res) => {
  try {
    const id = req.params.id
    const { active } = req.body
    await query('UPDATE users SET active = ? WHERE id = ?', [active ? 1 : 0, id])
    res.json({ ok: true })
  } catch { res.status(500).json({ error: 'server' }) }
})

router.post('/', requireRole('admin'), async (req, res) => {
  try {
    const { email, password, full_name, phone, role } = req.body
    if (!email || !password || !role) return res.status(400).json({ error: 'invalid' })
    const exists = await query('SELECT id FROM users WHERE email = ?', [email])
    if (exists.length) return res.status(409).json({ error: 'exists' })
    const hash = await bcrypt.hash(password, 10)
    const r = await query('INSERT INTO users (email, password_hash, full_name, phone, active) VALUES (?, ?, ?, ?, 1)', [email, hash, full_name || null, phone || null])
    await query('INSERT INTO user_roles (user_id, role) VALUES (?, ?)', [r.insertId, role])
    res.json({ id: r.insertId })
  } catch { res.status(500).json({ error: 'server' }) }
})

export default router