import { getPatients } from '@/lib/data';
import PatientClientPage from './components/PatientClientPage';

export default async function PatientsPage({
  searchParams,
}: {
  searchParams?: {
    query?: string;
  };
}) {
  const query = searchParams?.query || '';
  const patients = await getPatients(query);

  return <PatientClientPage patients={patients} />;
}
