import { getPatientById, getVisitsForPatient } from '@/lib/data';
import { notFound } from 'next/navigation';
import PatientDetailClientPage from './components/PatientDetailClientPage';

export default async function PatientDetailPage({ params }: { params: { id: string } }) {
  const id = params.id;
  
  const [patient, visits] = await Promise.all([
    getPatientById(id),
    getVisitsForPatient(id),
  ]);

  if (!patient) {
    notFound();
  }

  return (
    <PatientDetailClientPage 
        patient={patient} 
        initialVisits={visits}
    />
  );
}
