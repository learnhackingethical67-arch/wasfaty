import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { apiGet, apiPost } from '@/lib/api'
import { useNavigate } from 'react-router-dom'

const Patients = () => {
  const [rows, setRows] = useState<any[]>([])
  const [full_name, setFullName] = useState('')
  const [gender, setGender] = useState('male')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [user_email, setUserEmail] = useState('')
  const [birth_date, setBirthDate] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const load = () => apiGet('/patients').then(setRows)
  useEffect(() => { load() }, [])

  const create = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await apiPost('/patients', { full_name, gender, phone, address, birth_date, user_email: user_email || undefined })
      setFullName(''); setPhone(''); setAddress(''); setBirthDate(''); setGender('male')
      setUserEmail('')
      load()
    } finally { setLoading(false) }
  }

  return (
    <DashboardLayout title="إدارة المرضى">
      <Card className="border-2">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>إضافة مريض</CardTitle>
          <Button variant="outline" onClick={() => navigate('/dashboard')}>عودة إلى لوحة التحكم</Button>
        </CardHeader>
        <CardContent>
          <form className="grid grid-cols-1 md:grid-cols-5 gap-3" onSubmit={create}>
            <div>
              <Label>الاسم الكامل</Label>
              <Input value={full_name} onChange={e => setFullName(e.target.value)} />
            </div>
            <div>
              <Label>الجنس</Label>
              <Select value={gender} onValueChange={setGender}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">ذكر</SelectItem>
                  <SelectItem value="female">أنثى</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>الهاتف</Label>
              <Input value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
            <div>
              <Label>العنوان</Label>
              <Input value={address} onChange={e => setAddress(e.target.value)} />
            </div>
            <div>
              <Label>ربط بحساب المريض (بريد)</Label>
              <Input type="email" value={user_email} onChange={e => setUserEmail(e.target.value)} placeholder="patient@example.com" />
            </div>
            <div>
              <Label>تاريخ الميلاد</Label>
              <Input type="date" value={birth_date} onChange={e => setBirthDate(e.target.value)} />
            </div>
            <div className="md:col-span-5">
              <Button type="submit" disabled={loading} className="w-full">إضافة</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-2 mt-6">
        <CardHeader><CardTitle>قائمة المرضى</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {rows.map(r => (
              <div key={r.id} className="flex items-center justify-between border rounded p-3">
                <div>
                  <div className="font-medium">{r.full_name}</div>
                  <div className="text-sm text-muted-foreground">{r.gender} - {r.phone || ''} - {r.address || ''}</div>
                </div>
                <Button variant="outline" onClick={() => navigate(`/doctor/prescriptions?patient_id=${r.id}`)}>عرض الوصفات</Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}

export default Patients