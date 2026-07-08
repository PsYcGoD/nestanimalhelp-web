import Link from 'next/link';
import { helplines } from '@/lib/static-data';

export default function HelplinesPage() {
  return (
    <main className="min-h-screen bg-blue-50">
      <div className="mx-auto max-w-4xl px-4 py-12">
        <Link href="/" className="text-blue-800 hover:underline">Back to home</Link>
        <h1 className="mt-6 text-4xl font-bold text-gray-950">Emergency Helplines</h1>
        <p className="mt-3 text-gray-700">
          Key national and city helplines are kept visible for urgent animal-help situations. Call first, confirm availability, and share exact location details.
        </p>

        <div className="mt-8 space-y-4">
          {helplines.map((line) => (
            <article key={`${line.scope}-${line.phone}`} className="rounded-lg border bg-white p-5 shadow-sm">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">{line.scope}</p>
                  <h2 className="mt-1 text-xl font-bold text-gray-950">{line.name}</h2>
                  <p className="mt-1 text-sm text-gray-600">{line.availability}</p>
                  <p className="mt-2 text-gray-700">{line.note}</p>
                </div>
                <a href={`tel:${line.phone}`} className="rounded-lg bg-blue-700 px-6 py-3 text-center font-semibold text-white hover:bg-blue-800">
                  Call {line.phone}
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
