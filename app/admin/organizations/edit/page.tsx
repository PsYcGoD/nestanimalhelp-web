import { Suspense } from 'react';
import AdminEntityForm from '../../_components/AdminEntityForm';

export default function EditOrganizationPage() {
  return (
    <Suspense fallback={<div className="rounded-lg border bg-white p-8 text-gray-600">Loading editor...</div>}>
      <AdminEntityForm entity="organizations" mode="edit" />
    </Suspense>
  );
}
