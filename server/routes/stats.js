import { Router } from 'express'
import { query } from '../db.js'

const router = Router()

router.get('/admin', async (_req, res) => {
  try {
    const users = await query('SELECT COUNT(*) as c FROM users')
    const pharmacies = await query('SELECT COUNT(*) as c FROM pharmacies')
    const prescriptions = await query('SELECT COUNT(*) as c FROM prescriptions')
    return res.json({ totalUsers: users[0].c || 0, totalPharmacies: pharmacies[0].c || 0, totalPrescriptions: prescriptions[0].c || 0 })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'server' })
  }
})

router.get('/doctor/:id', async (req, res) => {
  try {
    const id = req.params.id
    const totalPrescriptions = await query('SELECT COUNT(*) as c FROM prescriptions WHERE doctor_id = ?', [id])
    const totalPatients = await query('SELECT COUNT(*) as c FROM patients WHERE created_by = ?', [id])
    const pendingPrescriptions = await query("SELECT COUNT(*) as c FROM prescriptions WHERE doctor_id = ? AND status = 'new'", [id])
    return res.json({ totalPrescriptions: totalPrescriptions[0].c || 0, totalPatients: totalPatients[0].c || 0, pendingPrescriptions: pendingPrescriptions[0].c || 0 })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'server' })
  }
})

router.get('/pharmacist', async (_req, res) => {
  try {
    const newPrescriptions = await query("SELECT COUNT(*) as c FROM prescriptions WHERE status = 'new'")
    const preparing = await query("SELECT COUNT(*) as c FROM prescriptions WHERE status = 'preparing'")
    const dispensed = await query("SELECT COUNT(*) as c FROM prescriptions WHERE status = 'dispensed'")
    const rejected = await query("SELECT COUNT(*) as c FROM prescriptions WHERE status = 'rejected'")
    return res.json({ newPrescriptions: newPrescriptions[0].c || 0, preparing: preparing[0].c || 0, dispensed: dispensed[0].c || 0, rejected: rejected[0].c || 0 })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'server' })
  }
})

export default router