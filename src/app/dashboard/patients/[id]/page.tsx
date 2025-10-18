import { getPatientById, getVisitsForPatient, getAttachmentsForPatient } from '@/lib/data';
import { notFound } from 'next/navigation';
import PatientDetailClientPage from './components/PatientDetailClientPage';

export default async function PatientDetailPage({ params }: { params: { id: string } }) {
  const id = params.id;
  
  const [patient, visits, attachments] = await Promise.all([
    getPatientById(id),
    getVisitsForPatient(id),
    getAttachmentsForPatient(id)
  ]);

  if (!patient) {
    notFound();
  }

  return (
    <PatientDetailClientPage 
        patient={patient} 
        initialVisits={visits}
        initialAttachments={attachments}
    />
  );
}
