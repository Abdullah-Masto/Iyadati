export type Patient = {
  id: string;
  fullName: string;
  phone?: string;
  address?: string;
  birthDate: string;
  createdAt: string;
};

export type Visit = {
  id: string;
  patientId: string;
  visitDate: string;
  clinicalExamination?: string;
  labExamination?: string;
  radiologyExamination?: string;
  diagnosis?: string;
  medications?: string;
  medicationHistory?: string;
  createdAt: string;
};
