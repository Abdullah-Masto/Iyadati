import { getPatientById, getVisitsForPatient, getAttachmentsForPatient } from '@/lib/data';
import { notFound } from 'next/navigation';
import PatientDetailClientPage from './components/PatientDetailClientPage';
import { Suspense } from 'react';
import Loading from './loading';

export default async function PatientDetailPage({ params }: { params: { id: string } }) {
  const id = params.id;
  
  // Fetching in parallel
  const patientPromise = getPatientById(id);
  const visitsPromise = getVisitsForPatient(id);
  const attachmentsPromise = getAttachmentsForPatient(id);

  const patient = await patientPromise;

  if (!patient) {
    notFound();
  }

  return (
    <Suspense fallback={<Loading />}>
      <PatientDetailClientPage 
        patient={patient} 
        initialVisits={await visitsPromise}
        initialAttachments={await attachmentsPromise}
      />
    </Suspense>
  );
}
