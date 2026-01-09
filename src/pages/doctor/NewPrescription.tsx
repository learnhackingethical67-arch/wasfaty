import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { apiGet, apiPost } from '@/lib/api'
import { toast } from 'sonner'
import { useI18n } from '@/contexts/I18nContext'
import { useNavigate } from 'react-router-dom'

const NewPrescription = () => {
  const [patients, setPatients] = useState<any[]>([])
  const [pharmacies, setPharmacies] = useState<any[]>([])
  const [patientId, setPatientId] = useState<string>('')
  const [pharmacyId, setPharmacyId] = useState<string>('')
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState([{ drug_name: '', dosage: '', frequency: '', duration_days: 1, instructions: '' }])
  const [loading, setLoading] = useState(false)
  const { t } = useI18n()
  const navigate = useNavigate()

  useEffect(() => {
    apiGet('/patients').then(setPatients).catch(() => setPatients([]))
    apiGet('/pharmacies').then(setPharmacies).catch(() => setPharmacies([]))
  }, [])

  const addItem = () => setItems([...items, { drug_name: '', dosage: '', frequency: '', duration_days: 1, instructions: '' }])
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i))
  const updateItem = (i: number, field: string, value: any) => {
    const next = [...items];
    // @ts-expect-error dynamic key
    next[i][field] = value
    setItems(next)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (!patientId) { toast.error('يرجى اختيار المريض'); setLoading(false); return }
      if (!items.length || !items[0].drug_name) { toast.error('أضف عنصرًا واحدًا على الأقل'); setLoading(false); return }
      const body = { patient_id: Number(patientId), pharmacy_id: (pharmacyId && pharmacyId !== 'none') ? Number(pharmacyId) : null, notes, items }
      const res = await apiPost('/prescriptions', body)
      if (res.error) toast.error('فشل الحفظ')
      else { toast.success('تم إنشاء الوصفة وإرسالها'); navigate('/doctor/prescriptions') }
    } catch { toast.error('حدث خطأ') } finally { setLoading(false) }
  }

  return (
    <DashboardLayout title={t('newPrescription')}>
      <Card className="border-2">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>بيانات الوصفة</CardTitle>
          <Button variant="outline" onClick={() => navigate('/dashboard')}>عودة إلى لوحة التحكم</Button>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" onSubmit={submit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>المريض</Label>
                <Select value={patientId} onValueChange={setPatientId}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {patients.map(p => (<SelectItem key={p.id} value={String(p.id)}>{p.full_name}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>الصيدلية (اختياري)</Label>
                <Select value={pharmacyId} onValueChange={setPharmacyId}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">بدون</SelectItem>
                    {pharmacies.map(ph => (<SelectItem key={ph.id} value={String(ph.id)}>{ph.name}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>ملاحظات</Label>
              <Input value={notes} onChange={e => setNotes(e.target.value)} />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>عناصر الوصفة</Label>
                <Button type="button" onClick={addItem}>إضافة عنصر</Button>
              </div>
              {items.map((it, i) => (
                <div key={i} className="grid grid-cols-1 md:grid-cols-5 gap-3">
                  <Input placeholder="اسم الدواء" value={it.drug_name} onChange={e => updateItem(i,'drug_name', e.target.value)} />
                  <Input placeholder="الجرعة" value={it.dosage} onChange={e => updateItem(i,'dosage', e.target.value)} />
                  <Input placeholder="التكرار" value={it.frequency} onChange={e => updateItem(i,'frequency', e.target.value)} />
                  <Input type="number" placeholder="الأيام" value={it.duration_days} onChange={e => updateItem(i,'duration_days', Number(e.target.value))} />
                  <div className="flex gap-2">
                    <Input placeholder="تعليمات" value={it.instructions} onChange={e => updateItem(i,'instructions', e.target.value)} />
                    <Button type="button" variant="outline" onClick={() => removeItem(i)}>حذف</Button>
                  </div>
                </div>
              ))}
            </div>

            <Button type="submit" disabled={loading} className="w-full">{t('saveSend')}</Button>
          </form>
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}

export default NewPrescription