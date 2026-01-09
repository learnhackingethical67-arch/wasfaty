import { useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'

const AddPharmacy = () => {
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const navigate = useNavigate()
  const { userRole } = useAuth()

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    await fetch(`${import.meta.env.VITE_API_URL}/pharmacies`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('auth_token')}` }, body: JSON.stringify({ name, address, phone, email }) })
    setName(''); setAddress(''); setPhone(''); setEmail('')
  }

  if (userRole !== 'doctor' && userRole !== 'admin') {
    return (
      <DashboardLayout title="إضافة صيدلية">
        <Card className="border-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>بيانات الصيدلية</CardTitle>
            <Button variant="outline" onClick={() => navigate('/dashboard')}>عودة إلى لوحة التحكم</Button>
          </CardHeader>
          <CardContent>
            <div className="text-red-600">لا تملك صلاحية إضافة صيدلية. يرجى تسجيل الدخول كطبيب أو مشرف.</div>
          </CardContent>
        </Card>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="إضافة صيدلية">
      <Card className="border-2">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>بيانات الصيدلية</CardTitle>
          <Button variant="outline" onClick={() => navigate('/dashboard')}>عودة إلى لوحة التحكم</Button>
        </CardHeader>
        <CardContent>
          <form className="grid grid-cols-1 md:grid-cols-4 gap-2" onSubmit={submit}>
            <Input placeholder="الاسم" value={name} onChange={e => setName(e.target.value)} />
            <Input placeholder="العنوان" value={address} onChange={e => setAddress(e.target.value)} />
            <Input placeholder="الهاتف" value={phone} onChange={e => setPhone(e.target.value)} />
            <Input placeholder="البريد" value={email} onChange={e => setEmail(e.target.value)} />
            <div className="md:col-span-4">
              <Button type="submit" className="w-full">إضافة</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}

export default AddPharmacy