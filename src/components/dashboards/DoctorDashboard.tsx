import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, FileText, Users } from 'lucide-react';
import { useState, useEffect } from 'react';
import { apiGet } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalPrescriptions: 0,
    totalPatients: 0,
    pendingPrescriptions: 0
  });

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const res = await apiGet(`/stats/doctor/${user!.id}`)
      setStats({
        totalPrescriptions: res.totalPrescriptions || 0,
        totalPatients: res.totalPatients || 0,
        pendingPrescriptions: res.pendingPrescriptions || 0
      })
    } catch (error) {
      setStats({ totalPrescriptions: 0, totalPatients: 0, pendingPrescriptions: 0 })
    }
  };

  return (
    <DashboardLayout title="لوحة تحكم الطبيب">
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">إجمالي الوصفات</CardTitle>
              <FileText className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{stats.totalPrescriptions}</div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">إجمالي المرضى</CardTitle>
              <Users className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-secondary">{stats.totalPatients}</div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">وصفات قيد الانتظار</CardTitle>
              <FileText className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-warning">{stats.pendingPrescriptions}</div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle>الإجراءات السريعة</CardTitle>
            <CardDescription>إنشاء وصفة طبية جديدة أو إدارة المرضى</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            <Button size="lg" className="gap-2" onClick={() => navigate('/doctor/new-prescription')}>
              <Plus className="w-5 h-5" />
              إنشاء وصفة جديدة
            </Button>
            <Button size="lg" variant="outline" className="gap-2" onClick={() => navigate('/doctor/patients')}>
              <Users className="w-5 h-5" />
              إدارة المرضى
            </Button>
            <Button size="lg" variant="outline" className="gap-2" onClick={() => navigate('/doctor/prescriptions')}>
              <FileText className="w-5 h-5" />
              عرض الوصفات
            </Button>
            <Button size="lg" variant="outline" className="gap-2" onClick={() => navigate('/doctor/add-pharmacy')}>
              <FileText className="w-5 h-5" />
              إضافة صيدلية
            </Button>
          </CardContent>
        </Card>

        {/* Recent Prescriptions */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle>الوصفات الأخيرة</CardTitle>
            <CardDescription>آخر الوصفات الطبية التي تم إنشاؤها</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12 text-muted-foreground">
              لا توجد وصفات بعد. ابدأ بإنشاء وصفة جديدة!
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default DoctorDashboard;
