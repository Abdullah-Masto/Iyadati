import { getPatientById, getVisitsForPatient, getAttachmentsForPatient } from '@/lib/data';
import { notFound } from 'next/navigation';
import PatientDetailClientPage from './components/PatientDetailClientPage';
import { Suspense } from 'react';
import Loading from './loading';

// Helper function to resolve promises from props
async function resolveProps(props: { params: { id: string } } | Promise<{ params: { id: string } }>) {
    return await props;
}

export default async function PatientDetailPage(props: { params: { id: string } }) {
  const { params } = await resolveProps(props);
  const id = params.id;
  
  // Fetching in parallel
  const patientPromise = getPatientById(id);
  const visitsPromise = getVisitsForPatient(id);
  const attachmentsPromise = getAttachmentsForPatient(id);

  const patient = await patientPromise;

  if (!patient) {
    notFound();
  }

  const visits = await visitsPromise;
  const attachments = await attachmentsPromise;

  return (
    <Suspense fallback={<Loading />}>
      <PatientDetailClientPage 
        patient={patient} 
        initialVisits={visits}
        initialAttachments={attachments}
      />
    </Suspense>
  );
}
