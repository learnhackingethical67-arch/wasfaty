import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { apiGet } from '@/lib/api'
import { useNavigate, useLocation } from 'react-router-dom'

const Prescriptions = () => {
  const [rows, setRows] = useState<any[]>([])
  const [patient, setPatient] = useState('')
  const [status, setStatus] = useState('')
  const [code, setCode] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  const load = async () => {
    const qs = new URLSearchParams()
    if (patient) qs.set('patient', patient)
    if (status && status !== 'all') qs.set('status', status)
    if (code) qs.set('code', code)
    if (from) qs.set('from', from)
    if (to) qs.set('to', to)
    const urlParams = new URLSearchParams(location.search)
    const pid = urlParams.get('patient_id')
    if (pid) qs.set('patient_id', pid)
    const data = await apiGet(`/prescriptions?${qs.toString()}`)
    setRows(data)
  }

  useEffect(() => { load() }, [location.search])

  const pdf = async (id: number) => {
    const tok = await apiGet(`/pdf/prescriptions/${id}/token`)
    const url = `${import.meta.env.VITE_API_URL}/pdf/prescriptions/${id}?token=${encodeURIComponent(tok.token || '')}`
    window.open(url, '_blank')
  }

  return (
    <DashboardLayout title="قائمة الوصفات">
      <Card className="border-2">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>بحث وتصفية</CardTitle>
          <Button variant="outline" onClick={() => navigate('/dashboard')}>عودة إلى لوحة التحكم</Button>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-2 mb-4">
            <Input placeholder="اسم المريض" value={patient} onChange={e => setPatient(e.target.value)} />
            <Input placeholder="الكود" value={code} onChange={e => setCode(e.target.value)} />
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger><SelectValue placeholder="الحالة" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="new">جديدة</SelectItem>
                <SelectItem value="preparing">قيد التحضير</SelectItem>
                <SelectItem value="dispensed">تم الصرف</SelectItem>
                <SelectItem value="rejected">مرفوضة</SelectItem>
              </SelectContent>
            </Select>
            <Input type="date" value={from} onChange={e => setFrom(e.target.value)} />
            <Input type="date" value={to} onChange={e => setTo(e.target.value)} />
          </div>
          <Button onClick={load}>تطبيق</Button>
        </CardContent>
      </Card>

      <Card className="border-2 mt-6">
        <CardHeader><CardTitle>النتائج</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {rows.length === 0 && <div className="text-center text-muted-foreground py-8">لا توجد نتائج</div>}
            {rows.map(r => (
              <div key={r.id} className="flex items-center justify-between border p-3 rounded">
                <div>
                  <div className="font-medium">{r.patient_name}</div>
                  <div className="text-sm text-muted-foreground">الحالة: {r.status} | الكود: {r.code}</div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => pdf(r.id)}>PDF</Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}

export default Prescriptions