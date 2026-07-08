'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminIndexPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/admin/dashboard');
  }, [router]);

  return (
    <div className="rounded-lg border bg-white p-8 text-center text-gray-600">
      Opening admin dashboard...
    </div>
  );
}
