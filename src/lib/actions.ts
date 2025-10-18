'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { 
  createPatient as dbCreatePatient, 
  createVisit as dbCreateVisit, 
  createAttachment as dbCreateAttachment,
  getAllData,
  restoreAllData,
} from './data';

const PatientSchema = z.object({
  fullName: z.string().min(3, { message: "الاسم الكامل مطلوب." }),
  phone: z.string().optional(),
  birthDate: z.string().min(1, { message: "تاريخ الميلاد مطلوب." }),
  address: z.string().optional(),
});

export async function createPatient(formData: FormData) {
  const validatedFields = PatientSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    birthDate: formData.get("birthDate"),
    address: formData.get("address"),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "فشلت الإضافة. يرجى ملء الحقول المطلوبة.",
    };
  }

  try {
    await dbCreatePatient(validatedFields.data);
    revalidatePath("/dashboard/patients");
    return { message: "تمت إضافة المريض بنجاح." };
  } catch (error) {
    return {
      message: "فشل في قاعدة البيانات: لا يمكن إنشاء المريض.",
    };
  }
}

const VisitSchema = z.object({
    patientId: z.string(),
    visitDate: z.string().min(1, { message: "تاريخ الفحص مطلوب." }),
    clinicalExamination: z.string().optional(),
    labExamination: z.string().optional(),
    radiologyExamination: z.string().optional(),
    diagnosis: z.string().optional(),
    medications: z.string().optional(),
    medicationHistory: z.string().optional(),
});

export async function createVisit(formData: FormData) {
    const validatedFields = VisitSchema.safeParse({
        patientId: formData.get('patientId'),
        visitDate: formData.get('visitDate'),
        clinicalExamination: formData.get('clinicalExamination'),
        labExamination: formData.get('labExamination'),
        radiologyExamination: formData.get('radiologyExamination'),
        diagnosis: formData.get('diagnosis'),
        medications: formData.get('medications'),
        medicationHistory: formData.get('medicationHistory'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: "فشلت الإضافة. يرجى ملء الحقول المطلوبة.",
        };
    }
    
    try {
        await dbCreateVisit(validatedFields.data);
        revalidatePath(`/dashboard/patients/${validatedFields.data.patientId}`);
        return { message: "تمت إضافة الزيارة بنجاح." };
    } catch (error) {
        return {
            message: "فشل في قاعدة البيانات: لا يمكن إضافة الزيارة.",
        };
    }
}

const AttachmentSchema = z.object({
    patientId: z.string(),
    fileName: z.string().min(1, { message: "اسم الملف مطلوب." }),
    fileContent: z.string().min(1, { message: "محتوى الملف مطلوب." }),
});

export async function createAttachment(formData: FormData) {
    const validatedFields = AttachmentSchema.safeParse({
      patientId: formData.get("patientId"),
      fileName: formData.get("fileName"),
      fileContent: formData.get("fileContent"),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: "فشلت الإضافة. يرجى تحديد ملف.",
        };
    }

    try {
        await dbCreateAttachment({
            patientId: validatedFields.data.patientId,
            fileName: validatedFields.data.fileName,
            fileContent: validatedFields.data.fileContent,
        });
        revalidatePath(`/dashboard/patients/${validatedFields.data.patientId}`);
        return { message: "تم رفع المرفق بنجاح." };
    } catch (error) {
        return {
            message: "فشل في قاعدة البيانات: لا يمكن إضافة المرفق.",
        };
    }
}


// Backup & Restore Actions
export async function downloadBackup() {
    try {
        const data = await getAllData();
        return { success: true, data };
    } catch (error) {
        const message = error instanceof Error ? error.message : 'فشل تصدير البيانات.';
        return { success: false, message };
    }
}

export async function restoreBackup(data: any) {
    try {
        // Basic validation
        if (!data || !Array.isArray(data.patients) || !Array.isArray(data.visits) || !Array.isArray(data.attachments)) {
            throw new Error('ملف النسخة الاحتياطية غير صالح أو تالف.');
        }
        await restoreAllData(data);
        revalidatePath('/dashboard', 'layout');
        return { success: true };
    } catch (error) {
        const message = error instanceof Error ? error.message : 'فشلت عملية الاستعادة.';
        return { success: false, message };
    }
}
