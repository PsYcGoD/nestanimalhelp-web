import Link from 'next/link';

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-5xl px-4 py-12">
        <Link href="/" className="text-green-800 hover:underline">Back to home</Link>
        <h1 className="mt-6 text-4xl font-bold text-gray-950">About NEST Animal Help</h1>
        <p className="mt-5 text-lg leading-8 text-gray-700">
          NEST Animal Help is an India-first emergency network for animals: vets, hospitals, NGOs, shelters, rescuers, helplines, first-aid guides, and cruelty-report guidance in one place.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            ['Emergency-first', 'The product starts with a short emergency flow instead of asking users to browse during a crisis.'],
            ['Verified data', 'Listings are designed around verification status, last checked dates, issue reports, and trust scoring.'],
            ['City-by-city coverage', 'NEST is strongest around Mumbai, Navi Mumbai, and Thane today, with Pune, Delhi NCR, Bengaluru, Chennai, Hyderabad, and Kolkata planned into the coverage roadmap.'],
          ].map(([title, copy]) => (
            <article key={title} className="rounded-lg border bg-green-50 p-5">
              <h2 className="font-bold text-gray-950">{title}</h2>
              <p className="mt-2 leading-7 text-gray-700">{copy}</p>
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-lg border bg-gray-50 p-6">
          <h2 className="text-2xl font-bold text-gray-950">What makes NEST different</h2>
          <p className="mt-3 leading-8 text-gray-700">
            The moat is not a long list of random phone numbers. The goal is fresh, verified, hyperlocal animal-help data with user reports, organisation claims, admin verification, and clear emergency ranking.
          </p>
        </div>
      </div>
    </main>
  );
}
