import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FileText, Download } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { apiGet } from '@/lib/api'
import { useNavigate } from 'react-router-dom'

const PatientDashboard = () => {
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
    <DashboardLayout title="لوحة تحكم المريض">
      <div className="space-y-6">
        {/* Info Card */}
        <Card className="border-2 border-primary/20 bg-primary/5">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center flex-shrink-0">
                <FileText className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">مرحباً بك في وصفتي</h3>
                <p className="text-muted-foreground leading-relaxed">
                  يمكنك عرض جميع وصفاتك الطبية، تتبع حالتها، وتحميل نسخ PDF منها
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* My Prescriptions */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle>وصفاتي الطبية</CardTitle>
            <CardDescription>جميع الوصفات الطبية الخاصة بك</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {error && <div className="text-center text-red-600 py-8">حدث خطأ: {error}</div>}
              {!error && rows.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">لا توجد وصفات طبية حالياً</div>
              )}
              {rows.map(r => (
                <div key={r.id} className="flex items-center justify-between border p-3 rounded">
                  <div>
                    <div className="font-medium">{r.patient_name}</div>
                    <div className="text-sm text-muted-foreground">الحالة: {r.status} | الكود: {r.code}</div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => navigate(`/patient/prescriptions/${r.id}`)}>تفاصيل</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default PatientDashboard;
