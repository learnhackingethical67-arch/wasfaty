import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Building2, Pill, FileText } from 'lucide-react';
import { useState, useEffect } from 'react';
import { apiGet } from '@/lib/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPharmacies: 0,
    totalPrescriptions: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await apiGet('/stats/admin')
      setStats({
        totalUsers: res.totalUsers || 0,
        totalPharmacies: res.totalPharmacies || 0,
        totalPrescriptions: res.totalPrescriptions || 0
      })
    } catch (error) {
      setStats({ totalUsers: 0, totalPharmacies: 0, totalPrescriptions: 0 })
    }
  };

  return (
    <DashboardLayout title="لوحة تحكم المدير">
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">إجمالي المستخدمين</CardTitle>
              <Users className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{stats.totalUsers}</div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">الصيدليات</CardTitle>
              <Building2 className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-secondary">{stats.totalPharmacies}</div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">إجمالي الوصفات</CardTitle>
              <FileText className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-accent">{stats.totalPrescriptions}</div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle>الإجراءات السريعة</CardTitle>
            <CardDescription>إدارة المستخدمين والصيدليات</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            <Button size="lg" className="gap-2">
              <Users className="w-5 h-5" />
              إدارة المستخدمين
            </Button>
            <Button size="lg" variant="outline" className="gap-2">
              <Building2 className="w-5 h-5" />
              إدارة الصيدليات
            </Button>
            <Button size="lg" variant="outline" className="gap-2">
              <Pill className="w-5 h-5" />
              قائمة الأدوية
            </Button>
            <Button size="lg" variant="outline" className="gap-2">
              <FileText className="w-5 h-5" />
              التقارير
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
