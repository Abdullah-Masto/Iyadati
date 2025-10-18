import type { Patient, Visit, Attachment } from './definitions';
import { format } from 'date-fns';

let patients: Patient[] = [
  {
    id: '1',
    fullName: 'أحمد محمود',
    phone: '0501234567',
    birthDate: '1985-03-15',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    fullName: 'فاطمة الزهراء',
    phone: '0557654321',
    birthDate: '1992-07-22',
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    fullName: 'خالد بن الوليد',
    phone: '0598877665',
    birthDate: '1978-11-02',
    createdAt: new Date().toISOString(),
  },
];

let visits: Visit[] = [
  {
    id: 'v1',
    patientId: '1',
    visitDate: '2023-10-26',
    notes: '<h3>الفحص السريري:</h3><p>المريض يعاني من صداع نصفي حاد.</p><h3>التشخيص:</h3><p>صداع نصفي مع هالة بصرية.</p>',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'v2',
    patientId: '2',
    visitDate: '2023-11-05',
    notes: '<h3>الفحص السريري:</h3><p>فحص روتيني، كل شيء طبيعي.</p><h3>التشخيص:</h3><p>لا يوجد.</p>',
    createdAt: new Date().toISOString(),
  },
];

let attachments: Attachment[] = [
  {
    id: 'a1',
    patientId: '1',
    fileName: 'تحليل_الدم.pdf',
    filePath: '/attachments/1/تحليل_الدم.pdf',
    createdAt: new Date().toISOString(),
  },
];


const simulateDelay = () => new Promise(res => setTimeout(res, Math.random() * 500 + 200));

// --- Patient Functions ---

export async function getPatients(query?: string): Promise<Patient[]> {
  await simulateDelay();
  if (!query) {
    return [...patients].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  return patients.filter(p => p.fullName.includes(query) || p.phone.includes(query))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getPatientById(id: string): Promise<Patient | undefined> {
  await simulateDelay();
  return patients.find(p => p.id === id);
}

export async function createPatient(data: Omit<Patient, 'id' | 'createdAt'>): Promise<Patient> {
  await simulateDelay();
  const newPatient: Patient = {
    ...data,
    id: String(Date.now()),
    createdAt: new Date().toISOString(),
  };
  patients.unshift(newPatient);
  return newPatient;
}

// --- Visit Functions ---

export async function getVisitsForPatient(patientId: string): Promise<Visit[]> {
    await simulateDelay();
    return [...visits].filter(v => v.patientId === patientId)
        .sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime());
}

export async function createVisit(data: Omit<Visit, 'id' | 'createdAt'>): Promise<Visit> {
  await simulateDelay();
  const newVisit: Visit = {
    ...data,
    id: `v${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  visits.push(newVisit);
  return newVisit;
}

// --- Attachment Functions ---

export async function getAttachmentsForPatient(patientId: string): Promise<Attachment[]> {
  await simulateDelay();
  return attachments.filter(a => a.patientId === patientId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function createAttachment(data: Omit<Attachment, 'id' | 'createdAt' | 'filePath'>): Promise<Attachment> {
  await simulateDelay();
  const newAttachment: Attachment = {
    ...data,
    id: `a${Date.now()}`,
    filePath: `/attachments/${data.patientId}/${data.fileName}`,
    createdAt: new Date().toISOString(),
  };
  attachments.push(newAttachment);
  return newAttachment;
}

// --- Stats Functions ---

export async function getStats() {
    await simulateDelay();
    const totalPatients = patients.length;
    const totalVisits = visits.length;
    const newPatientsThisMonth = patients.filter(p => new Date(p.createdAt).getMonth() === new Date().getMonth()).length;
    return { totalPatients, totalVisits, newPatientsThisMonth };
}


// --- Backup/Restore Functions ---

export async function getBackupData() {
  await simulateDelay();
  return { patients, visits, attachments };
}

export async function restoreData(data: { patients: Patient[]; visits: Visit[]; attachments: Attachment[] }) {
  await simulateDelay();
  patients = data.patients || [];
  visits = data.visits || [];
  attachments = data.attachments || [];
  return { success: true };
}
