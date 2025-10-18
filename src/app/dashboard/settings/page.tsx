'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

const ClinicProfileSchema = z.object({
  clinicName: z.string().min(2, 'اسم العيادة مطلوب'),
  doctorName: z.string().min(2, 'اسم الطبيب مطلوب'),
  specialty: z.string().min(2, 'التخصص مطلوب'),
});

type ClinicProfileFormValues = z.infer<typeof ClinicProfileSchema>;

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [mounted, setMounted] = React.useState(false);

  const form = useForm<ClinicProfileFormValues>({
    resolver: zodResolver(ClinicProfileSchema),
    defaultValues: {
      clinicName: '',
      doctorName: '',
      specialty: '',
    },
  });

  React.useEffect(() => {
    setMounted(true);
    try {
      const savedProfile = localStorage.getItem('clinicProfile');
      if (savedProfile) {
        const profile = JSON.parse(savedProfile);
        form.reset(profile);
      }
    } catch (error) {
      console.error("Failed to load clinic profile from localStorage", error);
    }
  }, [form]);

  function onSubmit(data: ClinicProfileFormValues) {
    try {
      localStorage.setItem('clinicProfile', JSON.stringify(data));
      toast({
        title: 'نجاح',
        description: 'تم حفظ معلومات العيادة بنجاح.',
      });
      // Force a re-render to update the sidebar if needed.
      window.dispatchEvent(new Event('storage'));
    } catch (error) {
      toast({
        title: 'خطأ',
        description: 'فشل حفظ المعلومات. قد يكون التخزين المحلي ممتلئًا.',
        variant: 'destructive',
      });
    }
  }

  if (!mounted) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>الإعدادات</CardTitle>
                <CardDescription>
                  إدارة معلومات العيادة وتفضيلات التطبيق.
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
          <CardTitle>معلومات العيادة</CardTitle>
          <CardDescription>
            سيتم استخدام هذه المعلومات في التقارير المطبوعة.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="clinicName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>اسم العيادة</FormLabel>
                    <FormControl>
                      <Input placeholder="عيادتي" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="doctorName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>اسم الطبيب</FormLabel>
                    <FormControl>
                      <Input placeholder="اسم الطبيب" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="specialty"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>التخصص</FormLabel>
                    <FormControl>
                      <Input placeholder="طبيب عام" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit">حفظ التغييرات</Button>
            </form>
          </Form>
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
          <div className="flex items-center space-x-2">
            <Label htmlFor="dark-mode" className="flex-grow">
              <span className="text-sm font-medium">الوضع الداكن</span>
              <p className="text-sm text-muted-foreground">
                قم بتفعيل الوضع الداكن لراحة عينيك.
              </p>
            </Label>
            <Switch
              id="dark-mode"
              checked={theme === 'dark'}
              onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
              aria-label="Toggle dark mode"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
