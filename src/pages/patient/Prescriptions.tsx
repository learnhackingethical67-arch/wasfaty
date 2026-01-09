import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { apiGet } from '@/lib/api'
import { useNavigate } from 'react-router-dom'

const Prescriptions = () => {
  const [rows, setRows] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  useEffect(() => {
    apiGet('/prescriptions').then(res => {
      if (Array.isArray(res)) { setRows(res); setError(null) }
      else { setRows([]); setError(res?.error || 'error') }
    }).catch(() => { setRows([]); setError('network') })
  }, [])

  return (
    <DashboardLayout title="وصفاتي الطبية">
      <Card className="border-2">
        <CardHeader><CardTitle>القائمة</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {error && <div className="text-center text-red-600 py-8">حدث خطأ: {error}</div>}
            {!error && rows.length === 0 && <div className="text-center text-muted-foreground py-8">لا توجد وصفات</div>}
            {rows.map(r => (
              <div key={r.id} className="flex items-center justify-between border p-3 rounded">
                <div>
                  <div className="font-medium">{r.patient_name}</div>
                  <div className="text-sm text-muted-foreground">الحالة: {r.status} | الكود: {r.code}</div>
                </div>
                <Button onClick={() => navigate(`/patient/prescriptions/${r.id}`)}>تفاصيل</Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}

export default Prescriptions