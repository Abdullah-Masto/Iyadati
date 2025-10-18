import type { Patient, Visit, Attachment } from './definitions';

let patients: Patient[] = [
  {
    id: '1',
    fullName: 'أحمد محمود',
    phone: '0501234567',
    birthDate: '1985-03-15',
    address: 'الرياض، حي العليا',
    createdAt: new Date('2023-01-10').toISOString(),
  },
  {
    id: '2',
    fullName: 'فاطمة الزهراء',
    phone: '0557654321',
    birthDate: '1992-07-22',
    address: 'جدة، حي الشاطئ',
    createdAt: new Date('2023-02-15').toISOString(),
  },
];

let visits: Visit[] = [
  {
    id: 'v1',
    patientId: '1',
    visitDate: '2023-10-26',
    clinicalExamination: '<p>المريض يعاني من <strong>صداع نصفي</strong> حاد.</p><img src="https://picsum.photos/seed/brain/400/200" alt="x-ray" />',
    labExamination: '<p>فحص دم شامل، النتائج <em>طبيعية</em>.</p>',
    radiologyExamination: '',
    diagnosis: '<h2>صداع نصفي مع هالة بصرية.</h2>',
    medications: '<ul><li>Sumatriptan 50mg عند اللزوم.</li></ul>',
    medicationHistory: '<p>لا يوجد تاريخ مرضي مهم.</p>',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'v2',
    patientId: '2',
    visitDate: '2023-11-01',
    clinicalExamination: '<p>شكوى من ألم في الحلق وسعال جاف.</p>',
    labExamination: '',
    radiologyExamination: '',
    diagnosis: '<h3>التهاب بلعوم فيروسي.</h3>',
    medications: '<ol><li>مسكنات</li><li>مشروبات دافئة</li></ol>',
    medicationHistory: '<p>حساسية من <strong>البنسلين</strong>.</p>',
    createdAt: new Date().toISOString(),
  },
];

let attachments: Attachment[] = [
    {
        id: 'a1',
        patientId: '1',
        fileName: 'تحليل_الدم_الشامل.pdf',
        url: '#',
        createdAt: '2023-10-26T10:00:00Z'
    },
    {
        id: 'a2',
        patientId: '1',
        fileName: 'صورة_اشعة_الصدر.jpg',
        url: '#',
        createdAt: '2023-09-15T14:30:00Z'
    }
];


const simulateDelay = () => new Promise(res => setTimeout(res, Math.random() * 300 + 100));

// --- Patient Functions ---

export async function getPatients(query?: string): Promise<Patient[]> {
  await simulateDelay();
  let filteredPatients = patients;
  if (query) {
    filteredPatients = patients.filter(p => 
        p.fullName.toLowerCase().includes(query.toLowerCase()) || 
        (p.phone && p.phone.includes(query))
    );
  }
  return [...filteredPatients].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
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
  visits.unshift(newVisit);
return newVisit;
}

// --- Attachment Functions ---

export async function getAttachmentsForPatient(patientId: string): Promise<Attachment[]> {
  await simulateDelay();
  return [...attachments].filter(a => a.patientId === patientId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function createAttachment(data: Omit<Attachment, 'id' | 'createdAt'>): Promise<Attachment> {
  await simulateDelay();
  const newAttachment: Attachment = {
    ...data,
    id: `a${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  attachments.unshift(newAttachment);
  return newAttachment;
}


// --- Stats Functions ---

export async function getStats() {
    await simulateDelay();
    const totalPatients = patients.length;
    const totalVisits = visits.length;
    const newPatientsThisMonth = patients.filter(p => {
        const patientDate = new Date(p.createdAt);
        const today = new Date();
        return patientDate.getMonth() === today.getMonth() && patientDate.getFullYear() === today.getFullYear();
    }).length;
    return { totalPatients, totalVisits, newPatientsThisMonth };
}


// --- Backup & Restore ---
export async function getAllData() {
    await simulateDelay();
    return { patients, visits, attachments };
}

export async function restoreAllData(data: { patients: Patient[], visits: Visit[], attachments: Attachment[] }) {
    await simulateDelay();
    patients = data.patients || [];
    visits = data.visits || [];
    attachments = data.attachments || [];
}
