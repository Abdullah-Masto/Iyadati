'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { CalendarIcon, FileIcon, FileText, Paperclip, PlusCircle, Printer, Upload } from 'lucide-react';

import type { Patient, Visit, Attachment } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { createVisit, createAttachment } from '@/lib/actions';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';

// Schemas for forms
const VisitSchema = z.object({
  notes: z.string().min(3, 'الملاحظات مطلوبة'),
});
type VisitFormValues = z.infer<typeof VisitSchema>;

const AttachmentSchema = z.object({
  file: z.any().refine((files) => files?.length === 1, 'الملف مطلوب.'),
});
type AttachmentFormValues = z.infer<typeof AttachmentSchema>;

export default function PatientDetailClientPage({
  patient,
  initialVisits,
  initialAttachments,
}: {
  patient: Patient;
  initialVisits: Visit[];
  initialAttachments: Attachment[];
}) {
  const { toast } = useToast();
  const [attachmentFormKey, setAttachmentFormKey] = React.useState(Date.now());

  const visitForm = useForm<VisitFormValues>({
    resolver: zodResolver(VisitSchema),
    defaultValues: { notes: '' },
  });

  const attachmentForm = useForm<AttachmentFormValues>({
    resolver: zodResolver(AttachmentSchema),
  });
  
  const handlePrint = () => {
    window.print();
  };

  async function onVisitSubmit(data: VisitFormValues) {
    const formData = new FormData();
    formData.append('patientId', patient.id);
    formData.append('visitDate', new Date().toISOString().split('T')[0]);
    formData.append('notes', data.notes);

    const result = await createVisit(formData);
    if (result?.message) {
      toast({
        title: 'إضافة زيارة',
        description: result.message,
        variant: result.errors ? 'destructive' : 'default',
      });
    }
    if (!result.errors) {
      visitForm.reset();
    }
  }
  
  async function onAttachmentSubmit(data: AttachmentFormValues) {
    const formData = new FormData();
    formData.append('patientId', patient.id);
    formData.append('fileName', data.file[0].name);

    const result = await createAttachment(formData);
    if (result?.message) {
      toast({
        title: 'إضافة مرفق',
        description: result.message,
        variant: 'default',
      });
    }
    attachmentForm.reset();
    setAttachmentFormKey(Date.now()); // Reset file input
  }
  
  const age = new Date().getFullYear() - new Date(patient.birthDate).getFullYear();

  return (
    <div className="space-y-6" id="print-area">
      <Card id="print-patient-info" className="print-section">
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <CardTitle className="text-2xl font-headline">{patient.fullName}</CardTitle>
            <CardDescription>العمر: {age} سنة | تاريخ التسجيل: {format(new Date(patient.createdAt), 'd MMMM yyyy', { locale: ar })}</CardDescription>
          </div>
          <Button variant="outline" size="icon" onClick={handlePrint} className="no-print">
            <Printer className="h-4 w-4" />
            <span className="sr-only">طباعة التقرير</span>
          </Button>
        </CardHeader>
        <CardContent className="print-info grid grid-cols-1 gap-4 sm:grid-cols-2">
            <p><strong>رقم الهاتف:</strong> {patient.phone || 'لا يوجد'}</p>
            <p><strong>تاريخ الميلاد:</strong> {format(new Date(patient.birthDate), 'd MMMM yyyy', { locale: ar })}</p>
        </CardContent>
      </Card>
      
      <Tabs defaultValue="notes" className="no-print">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="notes"><FileText className="ml-2 h-4 w-4" />الملاحظات الطبية</TabsTrigger>
          <TabsTrigger value="attachments"><Paperclip className="ml-2 h-4 w-4" />المرفقات</TabsTrigger>
        </TabsList>
        
        <TabsContent value="notes">
            <Card>
                <CardHeader>
                    <CardTitle>إضافة ملاحظة جديدة</CardTitle>
                </CardHeader>
                <CardContent>
                    <Form {...visitForm}>
                        <form onSubmit={visitForm.handleSubmit(onVisitSubmit)} className="space-y-4">
                            <FormField
                                control={visitForm.control}
                                name="notes"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>ملاحظات الزيارة</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="اكتب الفحص السريري والتشخيص هنا..." rows={5} {...field} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button type="submit" disabled={visitForm.formState.isSubmitting}>
                                <PlusCircle className="ml-2 h-4 w-4" />
                                {visitForm.formState.isSubmitting ? 'جاري الحفظ...' : 'حفظ الملاحظة'}
                            </Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>

            <div className="mt-6 space-y-4" id="print-notes">
                <h3 className="text-lg font-semibold">تاريخ الزيارات</h3>
                {initialVisits.length > 0 ? (
                initialVisits.map((visit) => (
                    <Card key={visit.id} className="visit-note">
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2 visit-note-date">
                                <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                                {format(new Date(visit.visitDate), 'eeee, d MMMM yyyy', { locale: ar })}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: visit.notes.replace(/\n/g, '<br />') }} />
                        </CardContent>
                    </Card>
                ))
                ) : (
                <p className="text-muted-foreground">لا توجد زيارات مسجلة لهذا المريض.</p>
                )}
            </div>
        </TabsContent>
        
        <TabsContent value="attachments">
            <Card>
                <CardHeader>
                    <CardTitle>إضافة مرفق جديد</CardTitle>
                </CardHeader>
                <CardContent>
                    <Form {...attachmentForm}>
                        <form key={attachmentFormKey} onSubmit={attachmentForm.handleSubmit(onAttachmentSubmit)} className="flex items-end gap-4">
                            <FormField
                                control={attachmentForm.control}
                                name="file"
                                render={({ field }) => (
                                    <FormItem className="flex-grow">
                                    <FormLabel>اختر ملف (PDF, صورة)</FormLabel>
                                    <FormControl>
                                        <Input type="file" onChange={(e) => field.onChange(e.target.files)} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button type="submit" disabled={attachmentForm.formState.isSubmitting}>
                                <Upload className="ml-2 h-4 w-4" />
                                {attachmentForm.formState.isSubmitting ? 'جاري الرفع...' : 'رفع الملف'}
                            </Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>

            <div className="mt-6 space-y-2" id="print-attachments">
                <h3 className="text-lg font-semibold">الملفات المرفقة</h3>
                {initialAttachments.length > 0 ? (
                    <ul className="divide-y divide-border rounded-md border">
                        {initialAttachments.map((attachment) => (
                            <li key={attachment.id} className="flex items-center justify-between p-3">
                                <div className="flex items-center gap-3">
                                    <FileIcon className="h-5 w-5 text-muted-foreground" />
                                    <span className="font-medium">{attachment.fileName}</span>
                                </div>
                                <Badge variant="outline">{format(new Date(attachment.createdAt), 'd MMM yyyy', { locale: ar })}</Badge>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-muted-foreground">لا توجد مرفقات لهذا المريض.</p>
                )}
            </div>
        </TabsContent>
      </Tabs>
      
      {/* This is the hidden printable version */}
      <div id="print-container" className="hidden">
        <h1 className="font-headline">تقرير المريض</h1>
        <div dangerouslySetInnerHTML={{ __html: document.getElementById('print-patient-info')?.innerHTML || '' }} />
        <div className="print-section">
            <h2 className="font-headline">الملاحظات الطبية</h2>
            <div dangerouslySetInnerHTML={{ __html: document.getElementById('print-notes')?.innerHTML || '' }} />
        </div>
        <div className="print-section">
            <h2 className="font-headline">الملفات المرفقة</h2>
            <div dangerouslySetInnerHTML={{ __html: document.getElementById('print-attachments')?.innerHTML || '' }} />
        </div>
      </div>
    </div>
  );
}
