import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function SettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>الإعدادات</CardTitle>
        <CardDescription>
          إدارة إعدادات حسابك وتفضيلات التطبيق.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">صفحة الإعدادات قيد الإنشاء حالياً.</p>
      </CardContent>
    </Card>
  );
}
