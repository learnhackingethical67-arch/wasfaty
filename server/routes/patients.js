import { Router } from 'express'
import { query } from '../db.js'
import { requireAuth } from '../middleware/auth.js'
import bcrypt from 'bcryptjs'

const router = Router()

router.use(requireAuth)

router.get('/', async (req, res) => {
  try {
    const rows = await query('SELECT p.*, u.email as linked_user_email, pu.user_id as linked_user_id FROM patients p LEFT JOIN patient_users pu ON pu.patient_id = p.id LEFT JOIN users u ON u.id = pu.user_id WHERE p.created_by = ?', [req.user.id])
    res.json(rows)
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }) }
})

router.post('/', async (req, res) => {
  try {
    const { full_name, gender, phone, address, birth_date, user_email } = req.body
    if (!full_name || !gender) return res.status(400).json({ error: 'invalid' })
    const result = await query(
      'INSERT INTO patients (full_name, gender, phone, address, birth_date, created_by) VALUES (?, ?, ?, ?, ?, ?)',
      [full_name, gender, phone || null, address || null, birth_date || null, req.user.id]
    )
    const patientId = result.insertId
    if (user_email) {
      const existing = await query('SELECT id FROM users WHERE email = ?', [user_email])
      let userId = existing[0]?.id
      if (!userId) {
        const pwd = Math.random().toString(36).slice(2, 8)
        const hash = await bcrypt.hash(pwd, 10)
        const u = await query('INSERT INTO users (email, password_hash, full_name) VALUES (?, ?, ?)', [user_email, hash, full_name])
        userId = u.insertId
        await query('INSERT INTO user_roles (user_id, role) VALUES (?, ?)', [userId, 'patient'])
      }
      await query('INSERT INTO patient_users (patient_id, user_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE user_id = VALUES(user_id)', [patientId, userId])
    }
    res.json({ id: patientId })
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }) }
})

router.post('/link-user', async (req, res) => {
  try {
    const { patient_id, user_email } = req.body
    if (!patient_id || !user_email) return res.status(400).json({ error: 'invalid' })
    const rows = await query('SELECT id, created_by, full_name FROM patients WHERE id = ?', [patient_id])
    if (!rows.length) return res.status(404).json({ error: 'not_found' })
    const patient = rows[0]
    if (patient.created_by !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'forbidden' })
    const existing = await query('SELECT id FROM users WHERE email = ?', [user_email])
    let userId = existing[0]?.id
    if (!userId) {
      const pwd = Math.random().toString(36).slice(2, 8)
      const hash = await bcrypt.hash(pwd, 10)
      const u = await query('INSERT INTO users (email, password_hash, full_name) VALUES (?, ?, ?)', [user_email, hash, patient.full_name])
      userId = u.insertId
      await query('INSERT INTO user_roles (user_id, role) VALUES (?, ?)', [userId, 'patient'])
    }
    await query('INSERT INTO patient_users (patient_id, user_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE user_id = VALUES(user_id)', [patient_id, userId])
    res.json({ ok: true })
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }) }
})

export default router