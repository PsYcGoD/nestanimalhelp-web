import Link from 'next/link';

const sections = [
  {
    title: '1. Information we collect',
    body: [
      'Account information such as name, email address, profile photo, and authentication provider details when you sign in.',
      'Request information submitted by users, organisers, NGOs, helpers, and volunteers, including contact details, location, organisation details, role requested, and supporting notes.',
      'Emergency flow information you enter, such as animal type, problem, area, city, landmark, or map location, so the service can show relevant help options.',
      'Newsletter consent choices, email subscription status, and broadcast preferences for users who choose to receive updates.',
      'Technical information such as device, browser, pages visited, timestamps, and security logs needed to operate and protect the service.',
    ],
  },
  {
    title: '2. How we use information',
    body: [
      'To show nearby helplines, organisations, guides, events, and rescue options.',
      'To review submissions, approve or reject portal access, moderate public content, and maintain listing quality.',
      'To contact users about submitted requests, corrections, safety issues, account support, or important service notices.',
      'To send newsletters and operational updates only where users have opted in, including volunteer needs, events, rescue updates, and community notices.',
      'To improve coverage, reliability, safety, fraud prevention, and the public rescue experience.',
    ],
  },
  {
    title: '3. Sharing and public content',
    body: [
      'We do not sell personal information.',
      'Approved organisation listings, events, live updates, reviews, helplines, and guide content may be shown publicly.',
      'We may share request or incident details with relevant responders, NGOs, clinics, organisers, or volunteers when needed to help resolve a rescue or safety issue.',
      'We may disclose information when required by law, to protect users, animals, responders, or the service, or to prevent misuse.',
    ],
  },
  {
    title: '4. Location and emergency data',
    body: [
      'Location information may be approximate or user-entered. It is used to route help and improve local search results.',
      'Do not submit sensitive personal addresses unless needed for a rescue or request.',
      'Emergency routing is informational. Always use judgment and contact local emergency responders, veterinarians, police, municipal authorities, or animal welfare bodies when appropriate.',
    ],
  },
  {
    title: '5. Data retention and security',
    body: [
      'We keep information for as long as needed to operate the service, review submissions, maintain records, resolve disputes, and meet legal or safety obligations.',
      'We use reasonable technical and organisational safeguards, but no online service can guarantee complete security.',
      'Users should avoid sharing unnecessary sensitive information in public submissions or reviews.',
    ],
  },
  {
    title: '6. Your choices and rights',
    body: [
      'You may request access, correction, or deletion of personal information, subject to safety, legal, fraud-prevention, and operational record requirements.',
      'You may sign out, stop using the service, or contact us about account and privacy questions.',
      'You may choose not to receive newsletters during signup. If you opt in, you may later ask us to unsubscribe your email.',
      'Some public or approved content may remain if needed for transparency, safety, moderation history, or legal compliance.',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-4xl px-4 py-16">
        <p className="text-sm font-black uppercase tracking-wide text-green-700">Legal</p>
        <h1 className="mt-2 text-4xl font-black text-gray-950">Privacy Policy</h1>
        <p className="mt-4 text-gray-600"><strong>Effective date:</strong> July 7, 2026</p>
        <p className="mt-6 leading-7 text-gray-700">
          This Privacy Policy explains how NEST Animal Help collects, uses, shares, and protects information when people use the website, account features, emergency flow, request forms, admin portal, and related services.
        </p>

        <div className="mt-10 space-y-8">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-2xl font-bold text-gray-950">{section.title}</h2>
              <ul className="mt-4 list-disc space-y-2 pl-6 leading-7 text-gray-700">
                {section.body.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <section className="mt-10 rounded-2xl border border-green-100 bg-green-50 p-6">
          <h2 className="text-xl font-bold text-gray-950">Contact</h2>
          <p className="mt-2 leading-7 text-gray-700">
            For privacy questions, corrections, deletion requests, or newsletter unsubscribe help, email{' '}
            <a href="mailto:sales@marketingstudios.in" className="font-bold text-green-800 hover:underline">sales@marketingstudios.in</a>
            {' '}or{' '}
            <a href="mailto:valan.dj@gmail.com" className="font-bold text-green-800 hover:underline">valan.dj@gmail.com</a>.
          </p>
        </section>

        <Link href="/" className="mt-8 inline-flex font-bold text-green-700 hover:underline">Back to Home</Link>
      </div>
    </main>
  );
}
