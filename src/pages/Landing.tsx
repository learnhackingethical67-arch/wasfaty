import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { Pill, Users, FileText, Shield } from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Pill,
      title: 'للأطباء',
      description: 'إنشاء وإدارة الوصفات الطبية الإلكترونية بسهولة',
      titleEn: 'For Doctors',
      descriptionEn: 'Create and manage electronic prescriptions easily'
    },
    {
      icon: Users,
      title: 'للصيادلة',
      description: 'استقبال ومعالجة الوصفات الطبية بكفاءة',
      titleEn: 'For Pharmacists',
      descriptionEn: 'Receive and process prescriptions efficiently'
    },
    {
      icon: FileText,
      title: 'للمرضى',
      description: 'متابعة وصفاتك الطبية وتحميل نسخ PDF',
      titleEn: 'For Patients',
      descriptionEn: 'Track your prescriptions and download PDFs'
    },
    {
      icon: Shield,
      title: 'آمن ومُحكم',
      description: 'حماية متقدمة لبيانات المرضى والوصفات',
      titleEn: 'Secure & Reliable',
      descriptionEn: 'Advanced protection for patient data'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background" dir="rtl">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
              <Pill className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">وصفتي</h1>
          </div>
          <Button onClick={() => navigate('/auth')} size="lg" className="gap-2">
            تسجيل الدخول
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto space-y-8">
          <h2 className="text-5xl md:text-6xl font-bold text-foreground leading-tight">
            نظام الوصفات الطبية
            <br />
            <span className="text-primary">الإلكترونية المتكامل</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            منصة حديثة وآمنة لإدارة الوصفات الطبية الإلكترونية تربط الأطباء والصيادلة والمرضى
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button onClick={() => navigate('/auth')} size="lg" className="text-lg px-8 gap-2">
              ابدأ الآن
            </Button>
            <Button onClick={() => navigate('/auth')} size="lg" variant="outline" className="text-lg px-8">
              معرفة المزيد
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="border-2 hover:border-primary/50 transition-all duration-300 hover:shadow-lg">
              <CardContent className="p-6 space-y-4">
                <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center">
                  <feature.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5">
          <CardContent className="p-12 text-center space-y-6">
            <h3 className="text-3xl font-bold text-foreground">جاهز للبدء؟</h3>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              انضم إلى المئات من المهنيين الصحيين الذين يستخدمون وصفتي لإدارة الوصفات الطبية
            </p>
            <Button onClick={() => navigate('/auth')} size="lg" className="text-lg px-12 gap-2">
              إنشاء حساب مجاني
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card/50 backdrop-blur-sm mt-20">
        <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">
          <p>© 2025 وصفتي - جميع الحقوق محفوظة</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
