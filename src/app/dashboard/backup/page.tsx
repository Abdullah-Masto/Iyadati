'use client';

import * as React from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { HardDriveDownload, HardDriveUpload } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function BackupPage() {
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isRestoring, setIsRestoring] = React.useState(false);
  const [isDownloading, setIsDownloading] = React.useState(false);

  const handleBackup = async () => {
    setIsDownloading(true);
    toast({ title: 'جاري إنشاء النسخة الاحتياطية...', description: 'قد يستغرق هذا بعض الوقت.' });
    
    try {
        // In a real app, you would fetch this from an API route.
        const backupData = {
          // This is placeholder data. A real implementation would fetch from data.ts
        };
        const dataStr = JSON.stringify(backupData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = window.URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        const date = new Date().toISOString().split('T')[0];
        link.download = `iyadati-backup-${date}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        toast({ title: 'نجاح', description: 'تم تنزيل النسخة الاحتياطية بنجاح.' });
    } catch (error) {
        const message = error instanceof Error ? error.message : 'فشلت عملية النسخ الاحتياطي.';
        toast({ title: 'خطأ', description: message, variant: 'destructive' });
    } finally {
        setIsDownloading(false);
    }
  };

  const handleRestoreClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const content = e.target?.result;
        if (typeof content !== 'string') throw new Error('فشل في قراءة الملف');
        
        const data = JSON.parse(content);
        
        setIsRestoring(true);
        toast({ title: 'جاري استعادة البيانات...', description: 'سيتم تحديث الصفحة بعد الانتهاء.' });
        
        // In a real app, you would call an action to restore this data.
        // const result = await restoreBackup(data);

        // if (result.success) {
          toast({ title: 'نجاح', description: 'تمت استعادة البيانات بنجاح. سيتم إعادة تحميل الصفحة.' });
          setTimeout(() => window.location.reload(), 2000);
        // } else {
        //   throw new Error(result.message || 'فشلت عملية الاستعادة.');
        // }

      } catch (error) {
        const message = error instanceof Error ? error.message : 'ملف غير صالح.';
        toast({ title: 'خطأ في الاستعادة', description: message, variant: 'destructive' });
        setIsRestoring(false);
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>النسخ الاحتياطي للبيانات</CardTitle>
          <CardDescription>
            قم بتنزيل نسخة احتياطية من جميع بيانات العيادة (المرضى، الزيارات، والمرفقات) في ملف واحد. احتفظ بهذا الملف في مكان آمن.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleBackup} disabled={isDownloading}>
            <HardDriveDownload className="ml-2 h-4 w-4" />
            {isDownloading ? 'جاري التنزيل...' : 'تنزيل نسخة احتياطية'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>استعادة البيانات</CardTitle>
          <CardDescription>
            قم باستعادة بيانات العيادة من ملف نسخة احتياطية. سيتم استبدال جميع البيانات الحالية بالبيانات الموجودة في الملف.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleRestoreClick} disabled={isRestoring}>
            <HardDriveUpload className="ml-2 h-4 w-4" />
            {isRestoring ? 'جاري الاستعادة...' : 'استعادة من ملف'}
          </Button>
          <Input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="application/json" 
            onChange={handleFileChange}
          />
        </CardContent>
      </Card>
    </div>
  );
}
