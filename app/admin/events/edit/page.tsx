import { Suspense } from 'react';
import AdminEntityForm from '../../_components/AdminEntityForm';

export default function EditEventPage() {
  return (
    <Suspense fallback={<div className="rounded-lg border bg-white p-8 text-gray-600">Loading editor...</div>}>
      <AdminEntityForm entity="events" mode="edit" />
    </Suspense>
  );
}
