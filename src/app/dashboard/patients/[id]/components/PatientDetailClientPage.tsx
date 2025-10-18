'use client';

import * as React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { CalendarIcon, PlusCircle, Printer, BookImage, FlaskConical, Stethoscope, Pill, ScrollText } from 'lucide-react';

import type { Patient, Visit } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { createVisit } from '@/lib/actions';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const VisitSectionSchema = z.object({
  title: z.string(),
  content: z.string().optional(),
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

export default function PatientDetailClientPage({
  patient,
  initialVisits,
}: {
  patient: Patient;
  initialVisits: Visit[];
}) {
  const { toast } = useToast();
  const [isAddingVisit, setIsAddingVisit] = React.useState(false);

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

  const handlePrint = () => {
    window.print();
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
      visitForm.reset();
      setIsAddingVisit(false);
    }
  }

  const age = new Date().getFullYear() - new Date(patient.birthDate).getFullYear();

  const visitSections = [
    { name: 'clinicalExamination', label: 'الفحص السريري', icon: Stethoscope },
    { name: 'labExamination', label: 'الفحص المخبري', icon: FlaskConical },
    { name: 'radiologyExamination', label: 'الفحص الشعاعي', icon: BookImage },
    { name: 'diagnosis', label: 'التشخيص', icon: Stethoscope },
    { name: 'medications', label: 'الأدوية', icon: Pill },
    { name: 'medicationHistory', label: 'تاريخ الأدوية', icon: ScrollText },
  ] as const;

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
            <p><strong>العنوان:</strong> {patient.address || 'لا يوجد'}</p>
            <p><strong>تاريخ الميلاد:</strong> {format(new Date(patient.birthDate), 'd MMMM yyyy', { locale: ar })}</p>
        </CardContent>
      </Card>
      
      <div className="no-print">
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
                          <FormLabel className="flex items-center gap-2">
                            <section.icon className="h-4 w-4" />
                            {section.label}
                          </FormLabel>
                          <FormControl>
                            <Textarea placeholder={`ادخل ${section.label}...`} rows={5} {...field} />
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

      <div className="mt-6 space-y-4" id="print-notes">
        <h3 className="text-lg font-semibold">تاريخ الزيارات</h3>
        {initialVisits.length > 0 ? (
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
                      {visit.clinicalExamination && (
                        <div>
                          <h4 className="font-bold flex items-center gap-2 mb-2"><Stethoscope className="h-4 w-4" />الفحص السريري</h4>
                          <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: visit.clinicalExamination.replace(/\n/g, '<br />') }} />
                        </div>
                      )}
                      {visit.labExamination && (
                        <div>
                          <h4 className="font-bold flex items-center gap-2 mb-2"><FlaskConical className="h-4 w-4" />الفحص المخبري</h4>
                          <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: visit.labExamination.replace(/\n/g, '<br />') }} />
                        </div>
                      )}
                      {visit.radiologyExamination && (
                         <div>
                          <h4 className="font-bold flex items-center gap-2 mb-2"><BookImage className="h-4 w-4" />الفحص الشعاعي</h4>
                          <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: visit.radiologyExamination.replace(/\n/g, '<br />') }} />
                        </div>
                      )}
                      {visit.diagnosis && (
                         <div>
                          <h4 className="font-bold flex items-center gap-2 mb-2"><Stethoscope className="h-4 w-4" />التشخيص</h4>
                          <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: visit.diagnosis.replace(/\n/g, '<br />') }} />
                        </div>
                      )}
                      {visit.medications && (
                         <div>
                          <h4 className="font-bold flex items-center gap-2 mb-2"><Pill className="h-4 w-4" />الأدوية</h4>
                          <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: visit.medications.replace(/\n/g, '<br />') }} />
                        </div>
                      )}
                       {visit.medicationHistory && (
                         <div>
                          <h4 className="font-bold flex items-center gap-2 mb-2"><ScrollText className="h-4 w-4" />تاريخ الأدوية</h4>
                          <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: visit.medicationHistory.replace(/\n/g, '<br />') }} />
                        </div>
                      )}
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
      
      <div id="print-container" className="hidden">
        <h1 className="font-headline">تقرير المريض</h1>
        {/* Content for printing will be populated dynamically */}
      </div>
    </div>
  );
}
