import { Router } from 'express'
import { query } from '../db.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const router = Router()

router.post('/signup', async (req, res) => {
  try {
    const { email, password, full_name, phone, role } = req.body
    if (!email || !password || !role) return res.status(400).json({ error: 'invalid' })
    const existing = await query('SELECT id FROM users WHERE email = ?', [email])
    if (existing.length) return res.status(409).json({ error: 'exists' })
    const hash = await bcrypt.hash(password, 10)
    const result = await query(
      'INSERT INTO users (email, password_hash, full_name, phone) VALUES (?, ?, ?, ?)',
      [email, hash, full_name || null, phone || null]
    )
    const userId = result.insertId
    await query('INSERT INTO user_roles (user_id, role) VALUES (?, ?)', [userId, role])
    return res.json({ ok: true })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'server' })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const rows = await query('SELECT id, email, password_hash FROM users WHERE email = ?', [email])
    if (!rows.length) return res.status(401).json({ error: 'invalid' })
    const user = rows[0]
    const ok = await bcrypt.compare(password, user.password_hash)
    if (!ok) return res.status(401).json({ error: 'invalid' })
    const roleRows = await query('SELECT role FROM user_roles WHERE user_id = ?', [user.id])
    const role = roleRows[0]?.role || null
    const token = jwt.sign({ id: user.id, email: user.email, role }, process.env.JWT_SECRET || 'devsecret', { expiresIn: '7d' })
    return res.json({ token, user: { id: user.id, email: user.email, role } })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'server' })
  }
})

export default router