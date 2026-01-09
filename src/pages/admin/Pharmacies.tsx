import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { apiGet } from '@/lib/api'

const Pharmacies = () => {
  const [rows, setRows] = useState<any[]>([])
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const load = () => apiGet('/pharmacies').then(setRows)
  useEffect(() => { load() }, [])

  const create = async () => {
    await fetch(`${import.meta.env.VITE_API_URL}/pharmacies`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('auth_token')}` }, body: JSON.stringify({ name, address, phone, email }) })
    setName(''); setAddress(''); setPhone(''); setEmail(''); load()
  }

  return (
    <DashboardLayout title="إدارة الصيدليات">
      <Card className="border-2">
        <CardHeader><CardTitle>إضافة صيدلية</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
            <Input placeholder="الاسم" value={name} onChange={e => setName(e.target.value)} />
            <Input placeholder="العنوان" value={address} onChange={e => setAddress(e.target.value)} />
            <Input placeholder="الهاتف" value={phone} onChange={e => setPhone(e.target.value)} />
            <Input placeholder="البريد" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <Button onClick={create}>إضافة</Button>
        </CardContent>
      </Card>

      <Card className="border-2 mt-6">
        <CardHeader><CardTitle>الصيدليات</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {rows.map(r => (
              <div key={r.id} className="border p-3 rounded">
                {r.name} - {r.address || ''} - {r.phone || ''} - {r.email || ''}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}

export default Pharmacies