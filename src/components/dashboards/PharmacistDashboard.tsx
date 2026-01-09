import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { apiGet } from '@/lib/api';
import { useNavigate } from 'react-router-dom';

const PharmacistDashboard = () => {
  const [stats, setStats] = useState({
    newPrescriptions: 0,
    preparing: 0,
    dispensed: 0,
    rejected: 0
  });

  const navigate = useNavigate();
  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await apiGet('/stats/pharmacist')
      setStats({
        newPrescriptions: res.newPrescriptions || 0,
        preparing: res.preparing || 0,
        dispensed: res.dispensed || 0,
        rejected: res.rejected || 0
      })
    } catch (error) {
      setStats({ newPrescriptions: 0, preparing: 0, dispensed: 0, rejected: 0 })
    }
  };

  return (
    <DashboardLayout title="لوحة تحكم الصيدلي">
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-2" onClick={() => navigate('/pharmacist/inbox')}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">وصفات جديدة</CardTitle>
              <FileText className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{stats.newPrescriptions}</div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">قيد التحضير</CardTitle>
              <Clock className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-warning">{stats.preparing}</div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">تم الصرف</CardTitle>
              <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-success">{stats.dispensed}</div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">مرفوضة</CardTitle>
              <XCircle className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-destructive">{stats.rejected}</div>
            </CardContent>
          </Card>
        </div>

        {/* Pending Prescriptions */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle>الوصفات الواردة</CardTitle>
            <CardDescription>الوصفات الجديدة التي تحتاج إلى معالجة</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12 text-muted-foreground">
              لا توجد وصفات جديدة حالياً
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default PharmacistDashboard;
