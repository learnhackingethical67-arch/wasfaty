import { Router } from 'express'
import { query } from '../db.js'
import { requireAuth } from '../middleware/auth.js'
import crypto from 'crypto'
import { sendMail } from '../email.js'

const router = Router()

router.use(requireAuth)

router.get('/', async (req, res) => {
  try {
    const { role, id } = req.user
    const { status, code, patient, from, to, patient_id } = req.query
    let sql = 'SELECT p.*, pa.full_name as patient_name FROM prescriptions p JOIN patients pa ON pa.id = p.patient_id'
    const where = []
    const params = []
    if (role === 'doctor') { where.push('p.doctor_id = ?'); params.push(id) }
    if (role === 'pharmacist') { /* show all */ }
    if (role === 'patient') { sql += ' JOIN patient_users pu ON pu.patient_id = pa.id'; where.push('pu.user_id = ?'); params.push(id) }
    if (status) { where.push('p.status = ?'); params.push(status) }
    if (code) { where.push('p.code = ?'); params.push(code) }
    if (patient) { where.push('pa.full_name LIKE ?'); params.push('%'+patient+'%') }
    if (patient_id) { where.push('p.patient_id = ?'); params.push(patient_id) }
    if (from) { where.push('p.created_at >= ?'); params.push(from) }
    if (to) { where.push('p.created_at <= ?'); params.push(to) }
    if (where.length) sql += ' WHERE ' + where.join(' AND ')
    sql += ' ORDER BY p.created_at DESC'
    const rows = await query(sql, params)
    res.json(rows)
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }) }
})

router.get('/:id', async (req, res) => {
  try {
    const pid = req.params.id
    const pres = await query('SELECT * FROM prescriptions WHERE id = ?', [pid])
    if (!pres.length) return res.status(404).json({ error: 'not_found' })
    const items = await query('SELECT * FROM prescription_items WHERE prescription_id = ?', [pid])
    const patient = await query('SELECT * FROM patients WHERE id = ?', [pres[0].patient_id])
    res.json({ prescription: pres[0], items, patient: patient[0] })
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }) }
})

router.post('/', async (req, res) => {
  try {
    const { patient_id, pharmacy_id, notes, items } = req.body
    if (!patient_id || !items || !Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'invalid' })
    const code = crypto.randomUUID()
  const r = await query('INSERT INTO prescriptions (code, patient_id, doctor_id, pharmacy_id, status, notes) VALUES (?, ?, ?, ?, ?, ?)', [code, patient_id, req.user.id, pharmacy_id || null, 'new', notes || null])
  const presId = r.insertId
    for (const it of items) {
      await query('INSERT INTO prescription_items (prescription_id, drug_name, dosage, frequency, duration_days, instructions) VALUES (?, ?, ?, ?, ?, ?)', [presId, it.drug_name, it.dosage, it.frequency, it.duration_days, it.instructions || null])
    }
    if (pharmacy_id) {
      const pr = await query('SELECT email, name FROM pharmacies WHERE id = ?', [pharmacy_id])
      const email = pr[0]?.email
      if (email) await sendMail(email, 'New e-Prescription', `A new prescription ${code} has been created.`)
    }
    res.json({ id: presId, code })
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }) }
})

router.patch('/:id/status', async (req, res) => {
  try {
    const pid = req.params.id
    const { status, reason } = req.body
    if (!['preparing','dispensed','rejected'].includes(status)) return res.status(400).json({ error: 'invalid' })
    const current = await query('SELECT status FROM prescriptions WHERE id = ?', [pid])
    if (!current.length) return res.status(404).json({ error: 'not_found' })
    await query('UPDATE prescriptions SET status = ?, rejection_reason = ? WHERE id = ?', [status, status === 'rejected' ? (reason || null) : null, pid])
    await query('INSERT INTO prescription_logs (prescription_id, previous_status, new_status, reason, changed_by, role) VALUES (?, ?, ?, ?, ?, ?)', [pid, current[0].status, status, reason || null, req.user.id, req.user.role])
    if (status === 'dispensed' || status === 'rejected') {
      const p = await query('SELECT pa.full_name, u.email FROM prescriptions pr JOIN patients pa ON pa.id = pr.patient_id LEFT JOIN users u ON u.id = pa.created_by WHERE pr.id = ?', [pid])
      const email = p[0]?.email
      if (email) await sendMail(email, `Prescription ${status}`, `Your prescription status is now ${status}.`)
    }
    res.json({ ok: true })
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }) }
})

export default router
