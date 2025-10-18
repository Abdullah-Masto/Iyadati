"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createPatient as dbCreatePatient, createVisit as dbCreateVisit, createAttachment as dbCreateAttachment, getBackupData, restoreData as dbRestoreData } from "./data";
import type { Patient, Visit, Attachment } from './definitions';

const PatientSchema = z.object({
  fullName: z.string().min(3, { message: "الاسم الكامل مطلوب." }),
  phone: z.string().optional(),
  birthDate: z.string().min(1, { message: "تاريخ الميلاد مطلوب." }),
});

export async function createPatient(formData: FormData) {
  const validatedFields = PatientSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    birthDate: formData.get("birthDate"),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "فشلت الإضافة. يرجى ملء الحقول المطلوبة.",
    };
  }

  try {
    await dbCreatePatient(validatedFields.data);
  } catch (error) {
    return {
      message: "فشل في قاعدة البيانات: لا يمكن إنشاء المريض.",
    };
  }

  revalidatePath("/patients");
  return { message: "تمت إضافة المريض بنجاح." };
}

const VisitSchema = z.object({
    patientId: z.string(),
    visitDate: z.string().min(1, { message: "تاريخ الزيارة مطلوب." }),
    notes: z.string().min(3, { message: "الملاحظات مطلوبة." }),
});

export async function createVisit(formData: FormData) {
    const validatedFields = VisitSchema.safeParse({
        patientId: formData.get("patientId"),
        visitDate: formData.get("visitDate"),
        notes: formData.get("notes"),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: "فشلت الإضافة. يرجى ملء الحقول المطلوبة.",
        };
    }
    
    try {
        await dbCreateVisit(validatedFields.data);
    } catch (error) {
        return {
            message: "فشل في قاعدة البيانات: لا يمكن إضافة الزيارة.",
        };
    }

    revalidatePath(`/patients/${validatedFields.data.patientId}`);
    return { message: "تمت إضافة الزيارة بنجاح." };
}

const AttachmentSchema = z.object({
    patientId: z.string(),
    fileName: z.string().min(1, { message: "اسم الملف مطلوب." }),
});

export async function createAttachment(formData: FormData) {
    const validatedFields = AttachmentSchema.safeParse({
        patientId: formData.get("patientId"),
        fileName: formData.get("fileName"),
    });

    if (!validatedFields.success) {
        return {
            message: "اسم الملف مطلوب.",
        };
    }

    try {
        await dbCreateAttachment(validatedFields.data);
    } catch (error) {
        return {
            message: "فشل في قاعدة البيانات: لا يمكن إضافة المرفق.",
        };
    }

    revalidatePath(`/patients/${validatedFields.data.patientId}`);
    return { message: "تمت إضافة المرفق بنجاح." };
}

export async function downloadBackup() {
    try {
        const data = await getBackupData();
        return { success: true, data };
    } catch (error) {
        return { success: false, message: "فشل إنشاء النسخة الاحتياطية." };
    }
}

export async function restoreBackup(data: { patients: Patient[]; visits: Visit[]; attachments: Attachment[] }) {
    try {
        await dbRestoreData(data);
        revalidatePath('/dashboard');
        revalidatePath('/patients');
        revalidatePath('/backup');
        return { success: true, message: "تمت استعادة البيانات بنجاح." };
    } catch (error) {
        return { success: false, message: "فشلت استعادة البيانات." };
    }
}
