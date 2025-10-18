"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createPatient as dbCreatePatient, createVisit as dbCreateVisit, getBackupData, restoreData as dbRestoreData } from "./data";
import type { Patient, Visit } from './definitions';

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
  } catch (error) {
    return {
      message: "فشل في قاعدة البيانات: لا يمكن إنشاء المريض.",
    };
  }

  revalidatePath("/dashboard/patients");
  return { message: "تمت إضافة المريض بنجاح." };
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
        patientId: formData.get("patientId"),
        visitDate: formData.get("visitDate"),
        clinicalExamination: formData.get("clinicalExamination"),
        labExamination: formData.get("labExamination"),
        radiologyExamination: formData.get("radiologyExamination"),
        diagnosis: formData.get("diagnosis"),
        medications: formData.get("medications"),
        medicationHistory: formData.get("medicationHistory"),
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

    revalidatePath(`/dashboard/patients/${validatedFields.data.patientId}`);
    return { message: "تمت إضافة الزيارة بنجاح." };
}
