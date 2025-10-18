'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>الإعدادات</CardTitle>
                <CardDescription>
                إدارة إعدادات حسابك وتفضيلات التطبيق.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">جار تحميل الإعدادات...</p>
            </CardContent>
        </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>الإعدادات</CardTitle>
          <CardDescription>
            إدارة إعدادات حسابك وتفضيلات التطبيق.
          </CardDescription>
        </CardHeader>
        <CardContent>
           <p className="text-muted-foreground">لا توجد إعدادات للحساب في الوقت الحالي.</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>المظهر</CardTitle>
          <CardDescription>
            تخصيص مظهر التطبيق. قم بالتبديل بين الوضع الفاتح والداكن.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="flex items-center justify-between">
                <Label htmlFor="dark-mode" className="flex flex-col space-y-1">
                    <span>الوضع الداكن</span>
                    <span className="font-normal leading-snug text-muted-foreground">
                        قم بتفعيل الوضع الداكن لراحة عينيك.
                    </span>
                </Label>
                <Switch
                    id="dark-mode"
                    checked={theme === 'dark'}
                    onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                />
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
