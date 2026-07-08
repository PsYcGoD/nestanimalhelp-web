import Link from 'next/link';
import { rescueGuides } from '@/lib/guide-content';

const priorityClasses: Record<string, string> = {
  Critical: 'bg-red-100 text-red-800',
  High: 'bg-amber-100 text-amber-900',
  Essential: 'bg-green-100 text-green-800',
};

export default function GuidesPage() {
  return (
    <main className="min-h-screen bg-green-50 pb-24 md:pb-0">
      <div className="mx-auto max-w-6xl px-4 py-6 md:py-12">
        <Link href="/" className="text-sm font-semibold text-green-800 hover:underline">
          Back to home
        </Link>

        <section className="mt-5 rounded-2xl border border-green-100 bg-white p-5 shadow-sm md:p-7">
          <p className="text-xs font-black uppercase tracking-wide text-green-700">Rescue guides</p>
          <h1 className="mt-2 text-3xl font-black leading-tight text-gray-950 md:text-5xl">
            Fast, practical help for animal emergencies
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-6 text-gray-700 md:text-base">
            These guides are built for real field use: what to do, what not to do, and what to say when calling help.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/emergency" className="rounded-xl bg-red-600 px-5 py-3 text-sm font-black text-white shadow-lg shadow-red-600/20">
              Start emergency flow
            </Link>
            <Link href="/find-help" className="rounded-xl bg-green-700 px-5 py-3 text-sm font-black text-white">
              Find nearby help
            </Link>
          </div>
        </section>

        <section className="mt-6 grid gap-3 md:grid-cols-4">
          {rescueGuides.map((guide) => (
            <a
              key={guide.id}
              href={`#${guide.id}`}
              className="rounded-2xl border border-green-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-green-300 hover:shadow-md"
            >
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">{guide.category}</span>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${priorityClasses[guide.priority] || priorityClasses.Essential}`}>
                  {guide.priority}
                </span>
              </div>
              <h2 className="mt-4 text-lg font-black leading-6 text-gray-950">{guide.title}</h2>
              <p className="mt-2 text-sm leading-5 text-gray-600">{guide.summary}</p>
            </a>
          ))}
        </section>

        <div className="mt-8 space-y-6">
          {rescueGuides.map((guide) => (
            <section id={guide.id} key={guide.id} className="scroll-mt-24 rounded-2xl border border-green-100 bg-white p-5 shadow-sm md:p-7">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">{guide.category}</span>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${priorityClasses[guide.priority] || priorityClasses.Essential}`}>
                  {guide.priority}
                </span>
              </div>

              <h2 className="mt-4 text-2xl font-black text-gray-950 md:text-3xl">{guide.title}</h2>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-gray-700 md:text-base">{guide.summary}</p>

              <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
                <div className="rounded-xl border border-slate-200 p-4">
                  <h3 className="font-black text-gray-950">Do this</h3>
                  <ol className="mt-3 space-y-3 text-sm leading-6 text-gray-700">
                    {guide.steps.map((step, index) => (
                      <li key={step} className="flex gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-950 text-xs font-black text-white">
                          {index + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="rounded-xl border border-red-100 bg-red-50 p-4">
                  <h3 className="font-black text-gray-950">Do not</h3>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-gray-700">
                    {guide.doNot.map((item) => (
                      <li key={item}>- {item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-gray-950 p-4 text-white">
                <p className="text-xs font-black uppercase tracking-wide text-green-300">Call script</p>
                <p className="mt-2 text-sm leading-6">{guide.script}</p>
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
