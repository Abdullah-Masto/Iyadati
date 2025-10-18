'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { 
  createPatient as dbCreatePatient, 
  createVisit as dbCreateVisit, 
  createAttachment as dbCreateAttachment,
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
    const validatedFields = VisitSchema.safeParse(Object.fromEntries(formData.entries()));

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
});

export async function createAttachment(formData: FormData) {
    const validatedFields = AttachmentSchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: "فشلت الإضافة. يرجى تحديد ملف.",
        };
    }

    try {
        // Note: In a real app, you would handle file upload to a blob storage here
        // and save the URL/reference instead of just the file name.
        await dbCreateAttachment({
            patientId: validatedFields.data.patientId,
            fileName: validatedFields.data.fileName,
            url: `/path/to/attachments/${validatedFields.data.fileName}`, // Placeholder URL
        });
        revalidatePath(`/dashboard/patients/${validatedFields.data.patientId}`);
        return { message: "تم رفع المرفق بنجاح." };
    } catch (error) {
        return {
            message: "فشل في قاعدة البيانات: لا يمكن إضافة المرفق.",
        };
    }
}

    