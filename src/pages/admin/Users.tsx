import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const Users = () => {
  const [rows, setRows] = useState<any[]>([])
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [full_name, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [role, setRole] = useState('doctor')
  const load = async () => {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/users`, { headers: { Authorization: `Bearer ${localStorage.getItem('auth_token')}` } })
    setRows(await res.json())
  }
  useEffect(() => { load() }, [])

  const create = async () => {
    await fetch(`${import.meta.env.VITE_API_URL}/users`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('auth_token')}` }, body: JSON.stringify({ email, password, full_name, phone, role }) })
    setEmail(''); setPassword(''); setFullName(''); setPhone(''); load()
  }
  const toggleActive = async (id: number, active: number) => {
    await fetch(`${import.meta.env.VITE_API_URL}/users/${id}/active`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('auth_token')}` }, body: JSON.stringify({ active: !active }) })
    load()
  }

  return (
    <DashboardLayout title="إدارة المستخدمين">
      <Card className="border-2">
        <CardHeader><CardTitle>إضافة مستخدم</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
            <Input placeholder="البريد" value={email} onChange={e => setEmail(e.target.value)} />
            <Input placeholder="كلمة المرور" value={password} onChange={e => setPassword(e.target.value)} />
            <Input placeholder="الاسم" value={full_name} onChange={e => setFullName(e.target.value)} />
            <Input placeholder="الهاتف" value={phone} onChange={e => setPhone(e.target.value)} />
            <Input placeholder="الدور (doctor/pharmacist/patient/admin)" value={role} onChange={e => setRole(e.target.value)} />
          </div>
          <Button onClick={create}>إضافة</Button>
        </CardContent>
      </Card>

      <Card className="border-2 mt-6">
        <CardHeader><CardTitle>المستخدمون</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {rows.map(r => (
              <div key={r.id} className="flex items-center justify-between border p-3 rounded">
                <div>{r.email} - {r.full_name || ''} - {r.phone || ''} - {(r.active ? 'مفعل' : 'موقوف')}</div>
                <Button onClick={() => toggleActive(r.id, r.active)} variant="outline">تبديل الحالة</Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}

export default Users