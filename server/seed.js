import dotenv from 'dotenv'
import { query } from './db.js'
import bcrypt from 'bcryptjs'

dotenv.config()

async function ensureUser(email, password, full_name, role) {
  const u = await query('SELECT id FROM users WHERE email = ?', [email])
  if (u.length) return u[0].id
  const hash = await bcrypt.hash(password, 10)
  const r = await query('INSERT INTO users (email, password_hash, full_name) VALUES (?, ?, ?)', [email, hash, full_name])
  const id = r.insertId
  const ur = await query('SELECT 1 FROM user_roles WHERE user_id = ? AND role = ?', [id, role])
  if (!ur.length) await query('INSERT INTO user_roles (user_id, role) VALUES (?, ?)', [id, role])
  return id
}

async function run() {
  const adminId = await ensureUser('admin@example.com', 'password', 'Admin User', 'admin')
  const docId = await ensureUser('doc@example.com', 'password', 'Doctor User', 'doctor')
  const phId = await ensureUser('ph@example.com', 'password', 'Pharmacist User', 'pharmacist')
  const patId = await ensureUser('pat@example.com', 'password', 'Patient User', 'patient')

  const pharm = await query('SELECT id FROM pharmacies LIMIT 1')
  let pharmacyId = pharm[0]?.id
  if (!pharmacyId) {
    const pr = await query('INSERT INTO pharmacies (name, address, phone, email) VALUES (?, ?, ?, ?)', ['Central Pharmacy', 'Main St', '0500000000', 'pharmacy@example.com'])
    pharmacyId = pr.insertId
  }

  const pRows = await query('SELECT id FROM patients WHERE created_by = ? LIMIT 1', [docId])
  let patientId = pRows[0]?.id
  if (!patientId) {
    const r = await query('INSERT INTO patients (full_name, gender, phone, created_by) VALUES (?, ?, ?, ?)', ['Ahmed Ali', 'male', '0501111111', docId])
    patientId = r.insertId
  }

  const link = await query('SELECT 1 FROM patient_users WHERE patient_id = ?', [patientId])
  if (!link.length) {
    await query('INSERT INTO patient_users (patient_id, user_id) VALUES (?, ?)', [patientId, patId])
  }

  const presRows = await query('SELECT id FROM prescriptions LIMIT 1')
  if (!presRows.length) {
    const code = 'SEED-'+Date.now()
    const r = await query('INSERT INTO prescriptions (code, patient_id, doctor_id, pharmacy_id, status, notes) VALUES (?, ?, ?, ?, ?, ?)', [code, patientId, docId, pharmacyId, 'new', 'Take with water'])
    const presId = r.insertId
    await query('INSERT INTO prescription_items (prescription_id, drug_name, dosage, frequency, duration_days, instructions) VALUES (?, ?, ?, ?, ?, ?)', [presId, 'Amoxicillin', '500mg', '2x/day', 5, 'After meals'])
  }
}

run().then(() => process.exit(0)).catch(() => process.exit(1))