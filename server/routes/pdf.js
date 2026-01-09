import { Router } from 'express'
import { query } from '../db.js'
import { requireAuth } from '../middleware/auth.js'
import PDFDocument from 'pdfkit'
import QRCode from 'qrcode'
import jwt from 'jsonwebtoken'

const router = Router()

router.use(requireAuth)

router.get('/prescriptions/:id/token', async (req, res) => {
  try {
    const pid = req.params.id
    const token = jwt.sign({ pid, uid: req.user?.id || null }, process.env.JWT_SECRET || 'devsecret', { expiresIn: '2m' })
    res.json({ token })
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }) }
})

router.get('/prescriptions/:id', async (req, res) => {
  try {
    const pid = req.params.id
    const presRows = await query('SELECT * FROM prescriptions WHERE id = ?', [pid])
    if (!presRows.length) return res.status(404).json({ error: 'not_found' })
    const pres = presRows[0]
    const items = await query('SELECT * FROM prescription_items WHERE prescription_id = ?', [pid])
    const patientRows = await query('SELECT * FROM patients WHERE id = ?', [pres.patient_id])
    const patient = patientRows[0]

    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename=prescription-${pres.code}.pdf`)

    const doc = new PDFDocument({ size: 'A4', margin: 50 })
    doc.pipe(res)

    doc.fontSize(20).text('وصفتي - Prescription', { align: 'center' })
    doc.moveDown()
    doc.fontSize(12)
    doc.text(`Code: ${pres.code}`)
    doc.text(`Patient: ${patient.full_name}`)
    doc.text(`Doctor ID: ${pres.doctor_id}`)
    doc.text(`Status: ${pres.status}`)
    if (pres.notes) doc.text(`Notes: ${pres.notes}`)
    doc.moveDown()

    doc.fontSize(14).text('Items:')
    doc.moveDown(0.5)
    items.forEach((it, idx) => {
      doc.fontSize(12).text(`${idx + 1}. ${it.drug_name} - ${it.dosage} - ${it.frequency} - ${it.duration_days} days`)
      if (it.instructions) doc.text(`   Instructions: ${it.instructions}`)
    })

    const url = `${process.env.PUBLIC_URL || 'http://localhost:8080'}/prescription/${pres.code}`
    const qrDataUrl = await QRCode.toDataURL(url)
    const qrBase64 = qrDataUrl.split(',')[1]
    const qrBuf = Buffer.from(qrBase64, 'base64')
    doc.addPage()
    doc.fontSize(16).text('Scan QR at pharmacy:', { align: 'center' })
    doc.image(qrBuf, { fit: [200, 200], align: 'center' })

    doc.end()
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }) }
})

export default router