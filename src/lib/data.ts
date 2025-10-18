import { promises as fs } from 'fs';
import path from 'path';
import type { Patient, Visit, Attachment } from './definitions';

const patientsPath = path.join(process.cwd(), 'src/lib/data/patients.json');
const visitsPath = path.join(process.cwd(), 'src/lib/data/visits.json');
const attachmentsPath = path.join(process.cwd(), 'src/lib/data/attachments.json');

async function readJSONFile<T>(filePath: string): Promise<T[]> {
    try {
        const fileContent = await fs.readFile(filePath, 'utf-8');
        return JSON.parse(fileContent);
    } catch (error) {
        // If the file does not exist, return an empty array
        if (isNodeError(error) && error.code === 'ENOENT') {
            return [];
        }
        console.error(`Error reading file ${filePath}:`, error);
        throw error;
    }
}

async function writeJSONFile<T>(filePath: string, data: T[]): Promise<void> {
    try {
        await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
        console.error(`Error writing file ${filePath}:`, error);
        throw error;
    }
}

// Helper to check for Node.js fs errors
function isNodeError(error: unknown): error is NodeJS.ErrnoException {
    return error instanceof Error;
}

const simulateDelay = () => new Promise(res => setTimeout(res, 50)); // Reduced delay

// --- Patient Functions ---

export async function getPatients(query?: string): Promise<Patient[]> {
  await simulateDelay();
  const patients = await readJSONFile<Patient>(patientsPath);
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
  const patients = await readJSONFile<Patient>(patientsPath);
  return patients.find(p => p.id === id);
}

export async function createPatient(data: Omit<Patient, 'id' | 'createdAt'>): Promise<Patient> {
  await simulateDelay();
  const patients = await readJSONFile<Patient>(patientsPath);
  const newPatient: Patient = {
    ...data,
    id: String(Date.now()),
    createdAt: new Date().toISOString(),
  };
  patients.unshift(newPatient);
  await writeJSONFile(patientsPath, patients);
  return newPatient;
}

// --- Visit Functions ---

export async function getVisitsForPatient(patientId: string): Promise<Visit[]> {
    await simulateDelay();
    const visits = await readJSONFile<Visit>(visitsPath);
    return [...visits].filter(v => v.patientId === patientId)
        .sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime());
}

export async function createVisit(data: Omit<Visit, 'id' | 'createdAt'>): Promise<Visit> {
  await simulateDelay();
  const visits = await readJSONFile<Visit>(visitsPath);
  const newVisit: Visit = {
    ...data,
    id: `v${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  visits.unshift(newVisit);
  await writeJSONFile(visitsPath, visits);
  return newVisit;
}

// --- Attachment Functions ---

export async function getAttachmentsForPatient(patientId: string): Promise<Attachment[]> {
  await simulateDelay();
  const attachments = await readJSONFile<Attachment>(attachmentsPath);
  return [...attachments].filter(a => a.patientId === patientId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function createAttachment(data: Omit<Attachment, 'id' | 'createdAt'>): Promise<Attachment> {
  await simulateDelay();
  const attachments = await readJSONFile<Attachment>(attachmentsPath);
  const newAttachment: Attachment = {
    ...data,
    id: `a${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  attachments.unshift(newAttachment);
  await writeJSONFile(attachmentsPath, attachments);
  return newAttachment;
}


// --- Stats Functions ---

export async function getStats() {
    await simulateDelay();
    const patients = await readJSONFile<Patient>(patientsPath);
    const visits = await readJSONFile<Visit>(visitsPath);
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
    const patients = await readJSONFile<Patient>(patientsPath);
    const visits = await readJSONFile<Visit>(visitsPath);
    const attachments = await readJSONFile<Attachment>(attachmentsPath);
    return { patients, visits, attachments };
}

export async function restoreAllData(data: { patients: Patient[], visits: Visit[], attachments: Attachment[] }) {
    await simulateDelay();
    await writeJSONFile(patientsPath, data.patients || []);
    await writeJSONFile(visitsPath, data.visits || []);
    await writeJSONFile(attachmentsPath, data.attachments || []);
}
