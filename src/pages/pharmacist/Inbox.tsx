import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { apiGet } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { useNavigate } from 'react-router-dom'
import { Input } from '@/components/ui/input'

const Inbox = () => {
  const [rows, setRows] = useState<any[]>([])
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<'all'|'new'|'preparing'|'dispensed'|'rejected'>('new')
  const load = () => {
    const qs = new URLSearchParams()
    if (status !== 'all') qs.set('status', status)
    if (q) qs.set('patient', q)
    apiGet(`/prescriptions?${qs.toString()}`).then(setRows)
  }
  useEffect(() => { load() }, [])

  return (
    <DashboardLayout title="الوصفات الواردة">
      <Card className="border-2">
        <CardHeader><CardTitle>قائمة الوصفات الجديدة</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2 mb-3">
              <div className="flex gap-2">
                {(['all','new','preparing','dispensed','rejected'] as const).map(s => (
                  <Button key={s} variant={status===s?'default':'outline'} size="sm" onClick={() => { setStatus(s); setTimeout(load,0) }}>
                    {s==='all'?'الكل': s==='new'?'جديدة': s==='preparing'?'قيد التحضير': s==='dispensed'?'تم الصرف':'مرفوضة'}
                  </Button>
                ))}
              </div>
              <Input placeholder="بحث بالاسم" value={q} onChange={e => setQ(e.target.value)} />
              <Button onClick={load}>بحث</Button>
            </div>
            {rows.length === 0 && <div className="text-center text-muted-foreground py-8">لا توجد وصفات جديدة</div>}
            {rows.map(r => (
              <div key={r.id} className="flex items-center justify-between border p-3 rounded">
                <div>
                  <div className="font-medium">{r.patient_name}</div>
                  <div className="text-sm text-muted-foreground">كود: {r.code}</div>
                </div>
                <Button onClick={() => navigate(`/pharmacist/prescriptions/${r.id}`)}>عرض</Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}

export default Inbox