import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import DashboardLayout from '@/components/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { apiGet, apiPatch } from '@/lib/api'

const PrescriptionDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState<any>(null)
  const load = () => apiGet(`/prescriptions/${id}`).then(setData)
  useEffect(() => { load() }, [id])

  const updateStatus = async (status: string) => {
    await apiPatch(`/prescriptions/${id}/status`, { status })
    load()
  }

  const reject = async () => {
    const reason = prompt('سبب الرفض') || ''
    await apiPatch(`/prescriptions/${id}/status`, { status: 'rejected', reason })
    load()
  }

  const downloadPdf = async () => {
    const tok = await apiGet(`/pdf/prescriptions/${id}/token`)
    const url = `${import.meta.env.VITE_API_URL}/pdf/prescriptions/${id}?token=${encodeURIComponent(tok.token || '')}`
    window.open(url, '_blank')
  }

  if (!data) return null
  const { prescription, items, patient } = data

  return (
    <DashboardLayout title="تفاصيل الوصفة">
      <Card className="border-2">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{patient.full_name}</CardTitle>
          <Button variant="outline" onClick={() => navigate('/pharmacist/inbox')}>عودة</Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="text-sm">الكود: {prescription.code}</div>
            <div className="text-sm">الحالة: {prescription.status}</div>
            <div className="text-sm">ملاحظات: {prescription.notes || '-'}</div>
            <div className="space-y-2">
              {items.map((it: any, i: number) => (
                <div key={i} className="border rounded p-2">
                  {it.drug_name} - {it.dosage} - {it.frequency} - {it.duration_days} يوم
                  {it.instructions ? <div className="text-sm text-muted-foreground">تعليمات: {it.instructions}</div> : null}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Button onClick={() => updateStatus('preparing')}>قيد التحضير</Button>
              <Button onClick={() => updateStatus('dispensed')} variant="outline">تم الصرف</Button>
              <Button onClick={reject} variant="destructive">رفض</Button>
              <Button onClick={downloadPdf} variant="secondary">تحميل PDF</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}

export default PrescriptionDetails