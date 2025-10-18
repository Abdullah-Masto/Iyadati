export type Patient = {
  id: string;
  fullName: string;
  phone: string;
  birthDate: string;
  createdAt: string;
};

export type Visit = {
  id: string;
  patientId: string;
  visitDate: string;
  notes: string;
  createdAt: string;
};

export type Attachment = {
  id: string;
  patientId: string;
  fileName: string;
  filePath: string; // In a real app, this would be a URL to cloud storage
  createdAt: string;
};
