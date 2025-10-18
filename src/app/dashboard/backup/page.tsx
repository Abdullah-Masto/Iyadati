'use client';

import * as React from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { HardDriveDownload, HardDriveUpload } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { downloadBackup, restoreBackup } from '@/lib/actions';
import { useRouter } from 'next/navigation';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function BackupPage() {
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isRestoring, setIsRestoring] = React.useState(false);
  const [isDownloading, setIsDownloading] = React.useState(false);
  const router = useRouter();

  const handleBackup = async () => {
    setIsDownloading(true);
    toast({ title: 'جاري إنشاء النسخة الاحتياطية...', description: 'قد يستغرق هذا بعض الوقت.' });
    
    try {
        const result = await downloadBackup();
        if (!result.success || !result.data) {
            throw new Error(result.message || 'فشلت عملية النسخ الاحتياطي.');
        }

        const dataStr = JSON.stringify(result.data, null, 2);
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
        
        const result = await restoreBackup(data);

        if (result.success) {
          toast({ title: 'نجاح', description: 'تمت استعادة البيانات بنجاح. سيتم إعادة تحميل الصفحة.' });
          // Full page reload to ensure data is fresh from the server files
          window.location.reload();
        } else {
          throw new Error(result.message || 'فشلت عملية الاستعادة.');
        }

      } catch (error) {
        const message = error instanceof Error ? error.message : 'ملف غير صالح أو تالف.';
        toast({ title: 'خطأ في الاستعادة', description: message, variant: 'destructive' });
        setIsRestoring(false);
      }
    };
    reader.readAsText(file);
    // Reset file input to allow uploading the same file again
    if(event.target) event.target.value = '';
  };

  return (
    <div className="space-y-8">
      <Alert variant="destructive">
        <AlertTitle>ميزة تجريبية</AlertTitle>
        <AlertDescription>
          النسخ الاحتياطي والاستعادة تعتمد على ملفات JSON وهي ليست قاعدة بيانات حقيقية. هذه الميزة مخصصة للعرض التوضيحي فقط.
        </AlertDescription>
      </Alert>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>النسخ الاحتياطي للبيانات</CardTitle>
            <CardDescription>
              قم بتنزيل نسخة احتياطية من جميع بيانات العيادة (المرضى، الزيارات، والمرفقات) في ملف JSON واحد. احتفظ بهذا الملف في مكان آمن.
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
              قم باستعادة بيانات العيادة من ملف نسخة احتياطية (JSON). <strong className="text-destructive">تحذير:</strong> سيتم استبدال جميع البيانات الحالية بالبيانات الموجودة في الملف.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="destructive" onClick={handleRestoreClick} disabled={isRestoring}>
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
    </div>
  );
}
