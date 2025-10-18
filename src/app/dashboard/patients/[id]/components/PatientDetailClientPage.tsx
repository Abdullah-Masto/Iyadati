'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { CalendarIcon, FileIcon, Paperclip, PlusCircle, Printer, Upload, Stethoscope, FlaskConical, BookImage, Pill, ScrollText, History } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

import type { Patient, Visit, Attachment } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { createVisit, createAttachment } from '@/lib/actions';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';

const RichTextEditor = dynamic(() => import('@/components/ui/RichTextEditor').then(mod => mod.RichTextEditor), { 
  ssr: false,
  loading: () => (
    <div className="space-y-2">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-24 w-full" />
    </div>
  ),
});


const VisitSchema = z.object({
  visitDate: z.string().min(1, 'تاريخ الفحص مطلوب'),
  clinicalExamination: z.string().optional(),
  labExamination: z.string().optional(),
  radiologyExamination: z.string().optional(),
  diagnosis: z.string().optional(),
  medications: z.string().optional(),
  medicationHistory: z.string().optional(),
});
type VisitFormValues = z.infer<typeof VisitSchema>;

const AttachmentSchema = z.object({
  file: z.any().refine((files) => files?.length === 1, 'الملف مطلوب.'),
});
type AttachmentFormValues = z.infer<typeof AttachmentSchema>;

const visitSections = [
    { name: 'clinicalExamination', label: 'الفحص السريري', icon: Stethoscope },
    { name: 'labExamination', label: 'الفحص المخبري', icon: FlaskConical },
    { name: 'radiologyExamination', label: 'الفحص الشعاعي', icon: BookImage },
    { name: 'diagnosis', label: 'التشخيص', icon: Stethoscope },
    { name: 'medications', label: 'الأدوية', icon: Pill },
    { name: 'medicationHistory', label: 'تاريخ الأدوية', icon: ScrollText },
] as const;

type SectionName = typeof visitSections[number]['name'];

// Helper function to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};


function PatientHistoryTab({ visits }: { visits: Visit[] }) {
  const [selectedSection, setSelectedSection] = React.useState<SectionName>('clinicalExamination');

  const filteredVisits = (visits || [])
    .filter(visit => visit[selectedSection])
    .sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime());

  return (
    <Card>
      <CardHeader>
        <CardTitle>استعراض تاريخ المريض</CardTitle>
        <CardDescription>اختر قسماً لعرض جميع الإدخالات السابقة المتعلقة به.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Select onValueChange={(value: SectionName) => setSelectedSection(value)} defaultValue={selectedSection}>
          <SelectTrigger>
            <SelectValue placeholder="اختر قسماً..." />
          </SelectTrigger>
          <SelectContent>
            {visitSections.map(section => (
              <SelectItem key={section.name} value={section.name}>
                <div className="flex items-center gap-2">
                  <section.icon className="h-4 w-4" />
                  {section.label}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="mt-4 space-y-4">
          {filteredVisits.length > 0 ? (
            filteredVisits.map(visit => (
              <Card key={visit.id} className="bg-muted/50">
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4" />
                    {format(new Date(visit.visitDate), 'eeee, d MMMM yyyy', { locale: ar })}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div 
                    className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1" 
                    dangerouslySetInnerHTML={{ __html: visit[selectedSection] || '' }} 
                  />
                </CardContent>
              </Card>
            ))
          ) : (
            <p className="text-muted-foreground text-center py-4">
              لا توجد إدخالات لهذا القسم.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}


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
  const [isAddingVisit, setIsAddingVisit] = React.useState(false);
  const [attachmentFormKey, setAttachmentFormKey] = React.useState(Date.now());
  const [isPrinting, setIsPrinting] = React.useState(false);
  const [clinicProfile, setClinicProfile] = React.useState({ clinicName: 'عيادتي', doctorName: 'الطبيب', specialty: 'التخصص' });

  React.useEffect(() => {
    try {
      const savedProfile = localStorage.getItem('clinicProfile');
      if (savedProfile) {
        setClinicProfile(JSON.parse(savedProfile));
      }
    } catch (error) {
      console.error("Failed to load clinic profile from localStorage", error);
    }
  }, []);

  const visitForm = useForm<VisitFormValues>({
    resolver: zodResolver(VisitSchema),
    defaultValues: { 
      visitDate: new Date().toISOString().split('T')[0],
      clinicalExamination: '',
      labExamination: '',
      radiologyExamination: '',
      diagnosis: '',
      medications: '',
      medicationHistory: '',
    },
  });

  const attachmentForm = useForm<AttachmentFormValues>({
    resolver: zodResolver(AttachmentSchema),
  });
  
  const handlePrint = async () => {
    const printContent = document.getElementById('print-container');
    const pageContent = document.getElementById('page-content');
    if (!printContent || !pageContent) return;

    setIsPrinting(true);
    toast({ title: 'جاري تحضير التقرير...', description: 'قد تستغرق العملية بضع لحظات.' });

    // Temporarily make the printable content visible for html2canvas
    pageContent.classList.add('hidden');
    printContent.classList.remove('hidden');
    printContent.classList.add('print-block');

    try {
        // Allow images to load
        await new Promise(resolve => setTimeout(resolve, 500));

        const canvas = await html2canvas(printContent, {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            logging: false,
            onclone: (document) => {
              // This might be needed if images are not loading from cross-origin sources
            }
        });

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'pt',
            format: 'a4',
        });
        
        pdf.internal.pageSize.setHeight(canvas.height * pdf.internal.pageSize.getWidth() / canvas.width);
        pdf.addImage(imgData, 'PNG', 0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight());

        pdf.save(`report-${patient.fullName}-${new Date().toISOString().split('T')[0]}.pdf`);
        toast({ title: 'نجاح', description: 'تم إنشاء ملف PDF بنجاح.' });

    } catch (error) {
        toast({
            variant: 'destructive',
            title: 'فشل إنشاء PDF',
            description: 'حدث خطأ أثناء إنشاء التقرير.',
        });
        console.error(error);
    } finally {
        // Revert visibility
        printContent.classList.remove('print-block');
        printContent.classList.add('hidden');
        pageContent.classList.remove('hidden');
        setIsPrinting(false);
    }
  };

  async function onVisitSubmit(data: VisitFormValues) {
    const formData = new FormData();
    formData.append('patientId', patient.id);
    Object.entries(data).forEach(([key, value]) => {
        formData.append(key, value || '');
    });

    const result = await createVisit(formData);
    if (result?.message) {
      toast({
        title: 'إضافة زيارة جديدة',
        description: result.message,
        variant: result.errors ? 'destructive' : 'default',
      });
    }
    if (!result.errors) {
      visitForm.reset({ 
        visitDate: new Date().toISOString().split('T')[0],
        clinicalExamination: '',
        labExamination: '',
        radiologyExamination: '',
        diagnosis: '',
        medications: '',
        medicationHistory: '',
      });
      setIsAddingVisit(false);
    }
  }

  async function onAttachmentSubmit(data: AttachmentFormValues) {
    if (!data.file || data.file.length === 0) {
      toast({ title: 'خطأ', description: 'الرجاء اختيار ملف أولاً.', variant: 'destructive' });
      return;
    }
    const file = data.file[0];

    try {
        const fileContent = await fileToBase64(file);
        
        const formData = new FormData();
        formData.append('patientId', patient.id);
        formData.append('fileName', file.name);
        formData.append('fileContent', fileContent);
        
        const result = await createAttachment(formData);

        if (result.errors) {
            throw new Error(result.message || 'فشل رفع الملف.');
        }

        toast({
            title: 'إضافة مرفق',
            description: result.message,
            variant: 'default',
        });
        attachmentForm.reset();
        setAttachmentFormKey(Date.now());
    } catch(error) {
        const message = error instanceof Error ? error.message : 'حدث خطأ غير متوقع.';
        toast({ title: 'خطأ', description: message, variant: 'destructive' });
    }
  }
  
  if (!patient) {
    return <div>جار تحميل المريض...</div>;
  }

  const age = new Date().getFullYear() - new Date(patient.birthDate).getFullYear();


  return (
    <>
    <div className="space-y-6" id="page-content">
      <Card id="patient-info">
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <CardTitle className="text-2xl font-headline">{patient.fullName}</CardTitle>
            <CardDescription>العمر: {age} سنة | تاريخ التسجيل: {format(new Date(patient.createdAt), 'd MMMM yyyy', { locale: ar })}</CardDescription>
          </div>
          <Button variant="outline" size="icon" onClick={handlePrint} disabled={isPrinting}>
            <Printer className="h-4 w-4" />
            <span className="sr-only">تنزيل تقرير PDF</span>
          </Button>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <p><strong>رقم الهاتف:</strong> {patient.phone || 'لا يوجد'}</p>
            <p><strong>العنوان:</strong> {patient.address || 'لا يوجد'}</p>
            <p><strong>تاريخ الميلاد:</strong> {format(new Date(patient.birthDate), 'd MMMM yyyy', { locale: ar })}</p>
        </CardContent>
      </Card>
      
      <Tabs defaultValue="notes">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="notes"><Stethoscope className="ml-2 h-4 w-4" />الزيارات</TabsTrigger>
          <TabsTrigger value="history"><History className="ml-2 h-4 w-4" />تاريخ المريض</TabsTrigger>
          <TabsTrigger value="attachments"><Paperclip className="ml-2 h-4 w-4" />المرفقات</TabsTrigger>
        </TabsList>
        
        <TabsContent value="notes">
            <div className="space-y-4">
              {!isAddingVisit && (
                <Button onClick={() => setIsAddingVisit(true)}>
                  <PlusCircle className="ml-2 h-4 w-4" />
                  إضافة زيارة / فحص جديد
                </Button>
              )}

              {isAddingVisit && (
                <Card>
                  <CardHeader>
                    <CardTitle>إضافة زيارة / فحص جديد</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Form {...visitForm}>
                      <form onSubmit={visitForm.handleSubmit(onVisitSubmit)} className="space-y-6">
                        <FormField
                          control={visitForm.control}
                          name="visitDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>تاريخ الفحص</FormLabel>
                              <FormControl>
                                <Input type="date" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {visitSections.map(section => (
                            <FormField
                                key={section.name}
                                control={visitForm.control}
                                name={section.name}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="flex items-center gap-2 mb-2">
                                            <section.icon className="h-4 w-4" />
                                            {section.label}
                                        </FormLabel>
                                        <FormControl>
                                            <RichTextEditor 
                                              value={field.value || ''}
                                              onChange={field.onChange}
                                              placeholder={`اكتب ${section.label} هنا...`}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        ))}
                        
                        <div className="flex gap-2 justify-end">
                          <Button type="button" variant="ghost" onClick={() => setIsAddingVisit(false)}>إلغاء</Button>
                          <Button type="submit" disabled={visitForm.formState.isSubmitting}>
                            <PlusCircle className="ml-2 h-4 w-4" />
                            {visitForm.formState.isSubmitting ? 'جاري الحفظ...' : 'حفظ الزيارة'}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="mt-6 space-y-4" id="visits-history">
              <h3 className="text-lg font-semibold">تاريخ الزيارات</h3>
              {(initialVisits || []).length > 0 ? (
                <Accordion type="single" collapsible className="w-full">
                  {initialVisits.map((visit) => (
                    <AccordionItem value={visit.id} key={visit.id}>
                      <AccordionTrigger>
                        <div className="flex items-center gap-2">
                          <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                          {format(new Date(visit.visitDate), 'eeee, d MMMM yyyy', { locale: ar })}
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <Card className="visit-note">
                          <CardContent className="pt-6 space-y-4">
                            {visitSections.map(section => (
                              visit[section.name] && (
                                <div key={section.name}>
                                  <h4 className="font-bold flex items-center gap-2 mb-2"><section.icon className="h-4 w-4" />{section.label}</h4>
                                  <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1" dangerouslySetInnerHTML={{ __html: visit[section.name]! }} />
                                </div>
                              )
                            ))}
                          </CardContent>
                        </Card>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              ) : (
                <p className="text-muted-foreground">لا توجد زيارات مسجلة لهذا المريض.</p>
              )}
            </div>
        </TabsContent>

        <TabsContent value="history">
          <PatientHistoryTab visits={initialVisits} />
        </TabsContent>
        
        <TabsContent value="attachments">
            <Card>
                <CardHeader>
                    <CardTitle>إضافة مرفق جديد</CardTitle>
                    <CardDescription>ارفع التقارير، صور الأشعة، أو أي ملفات أخرى متعلقة بالمريض.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...attachmentForm}>
                        <form key={attachmentFormKey} onSubmit={attachmentForm.handleSubmit(onAttachmentSubmit)} className="flex flex-col sm:flex-row items-end gap-4">
                            <FormField
                                control={attachmentForm.control}
                                name="file"
                                render={({ field: { onChange, value, ...rest }}) => (
                                    <FormItem className="flex-grow w-full">
                                    <FormLabel>اختر ملف</FormLabel>
                                    <FormControl>
                                        <Input type="file" onChange={(e) => onChange(e.target.files)} {...rest} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button type="submit" disabled={attachmentForm.formState.isSubmitting} className="w-full sm:w-auto">
                                <Upload className="ml-2 h-4 w-4" />
                                {attachmentForm.formState.isSubmitting ? 'جاري الرفع...' : 'رفع الملف'}
                            </Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>

            <div className="mt-6 space-y-2" id="attachments-list">
                <h3 className="text-lg font-semibold">الملفات المرفقة</h3>
                {(initialAttachments || []).length > 0 ? (
                    <ul className="divide-y divide-border rounded-md border">
                        {initialAttachments.map((attachment) => (
                            <li key={attachment.id} className="flex items-center justify-between p-3">
                                <div className="flex items-center gap-3">
                                    <FileIcon className="h-5 w-5 text-muted-foreground" />
                                    <a href={attachment.fileContent} download={attachment.fileName} className="font-medium hover:underline" title={attachment.fileName}>{attachment.fileName}</a>
                                </div>
                                <Badge variant="outline">{format(new Date(attachment.createdAt), 'd MMM yyyy', { locale: ar })}</Badge>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-muted-foreground mt-4">لا توجد مرفقات لهذا المريض.</p>
                )}
            </div>
        </TabsContent>
      </Tabs>
    </div>

    {/* This is the hidden printable version */}
    <div id="print-container" className="hidden bg-white text-black p-8" style={{ fontFamily: 'Tajawal, sans-serif' }}>
        <div id="print-header" className="text-center mb-8">
            <h1 className="font-headline text-3xl font-bold mb-2">{clinicProfile.clinicName}</h1>
            <p className="text-lg">{clinicProfile.doctorName} - {clinicProfile.specialty}</p>
        </div>
        <hr className="my-6 border-gray-300" />
        <div id="print-patient-info" className="mb-6">
            <h2 className="font-headline text-2xl font-bold mb-4 border-b-2 border-gray-300 pb-2">بيانات المريض</h2>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-base">
                <p><strong>اسم المريض:</strong> {patient.fullName}</p>
                <p><strong>العمر:</strong> {age} سنة</p>
                <p><strong>تاريخ الميلاد:</strong> {format(new Date(patient.birthDate), 'd MMMM yyyy', { locale: ar })}</p>
                <p><strong>تاريخ التسجيل:</strong> {format(new Date(patient.createdAt), 'd MMMM yyyy', { locale: ar })}</p>
                <p><strong>رقم الهاتف:</strong> {patient.phone || 'لا يوجد'}</p>
                <p><strong>العنوان:</strong> {patient.address || 'لا يوجد'}</p>
            </div>
        </div>
        <hr className="my-6 border-gray-300" />
        <div id="print-visits">
            <h2 className="font-headline text-2xl font-bold my-4 border-b-2 border-gray-300 pb-2">تاريخ الزيارات والفحوصات</h2>
            {(initialVisits || []).map(visit => (
                <div key={visit.id} className="mb-8 visit-print-item" style={{ pageBreakInside: 'avoid' }}>
                    <h3 className="font-bold text-lg mb-3 border-b border-gray-200 pb-2">
                        تاريخ الزيارة: {format(new Date(visit.visitDate), 'eeee, d MMMM yyyy', { locale: ar })}
                    </h3>
                    <div className="space-y-4">
                        {visitSections.map(section => (
                            visit[section.name] && (
                            <div key={section.name}>
                                <h4 className="font-bold flex items-center gap-2 mb-1 text-md"><section.icon className="h-4 w-4" />{section.label}</h4>
                                <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: visit[section.name]! }} />
                            </div>
                            )
                        ))}
                    </div>
                </div>
            ))}
        </div>
    </div>
    </>
  );
}
