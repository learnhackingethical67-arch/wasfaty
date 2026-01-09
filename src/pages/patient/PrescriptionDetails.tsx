import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import DashboardLayout from '@/components/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { apiGet } from '@/lib/api'

const PrescriptionDetails = () => {
  const { id } = useParams()
  const [data, setData] = useState<any>(null)
  useEffect(() => { apiGet(`/prescriptions/${id}`).then(setData) }, [id])
  if (!data) return null
  const { prescription, items, patient } = data
  const downloadPdf = async () => {
    const tok = await apiGet(`/pdf/prescriptions/${id}/token`)
    const url = `${import.meta.env.VITE_API_URL}/pdf/prescriptions/${id}?token=${encodeURIComponent(tok.token || '')}`
    window.open(url, '_blank')
  }

  return (
    <DashboardLayout title="تفاصيل الوصفة">
      <Card className="border-2">
        <CardHeader><CardTitle>{patient.full_name}</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="text-sm">الحالة: {prescription.status}</div>
            <div className="text-sm">الكود: {prescription.code}</div>
            <div className="space-y-2">
              {items.map((it: any, i: number) => (
                <div key={i} className="border rounded p-2">
                  {it.drug_name} - {it.dosage} - {it.frequency} - {it.duration_days} يوم
                  {it.instructions ? <div className="text-sm text-muted-foreground">تعليمات: {it.instructions}</div> : null}
                </div>
              ))}
            </div>
            <Button onClick={downloadPdf}>تحميل PDF</Button>
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}

export default PrescriptionDetails