import Link from 'next/link';
import LandingActionCards from '@/app/_components/LandingActionCards';
import LandingMediaGrid from '@/app/_components/LandingMediaGrid';
import LiveImpactFeed from '@/app/_components/LiveImpactFeed';
import { guides, helplines, publicEvents } from '@/lib/static-data';

const stats = [
  ['460+', 'verified and scraped listings'],
  ['9', 'launch cities across India'],
  ['13+', 'helplines and escalation routes'],
  ['24/7', 'emergency-first workflow'],
];

const adminFeatures = [
  'Requests arrive in one review inbox: NGOs, organisers, helpers, volunteers, live updates, and reports.',
  'Approved teams get only the tools they need: events, helplines, guides, updates, or their own organisation work.',
  'Broadcast urgent needs to opted-in supporters: events, helper calls, volunteer requests, and rescue updates.',
];

function formatEventDate(value: string) {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

export default function Home() {
  const featuredHelplines = helplines.filter((line) => line.scope === 'Mumbai').slice(0, 6);
  const featuredGuides = guides.slice(0, 6);

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f8fbf6] pb-24 text-slate-950 md:pb-0">
      <section className="mx-auto grid max-w-7xl items-start gap-6 px-4 py-5 sm:px-6 md:py-8 lg:min-h-[calc(100vh-76px)] lg:grid-cols-[0.78fr_1.22fr] lg:px-8 lg:py-10">
        <div className="min-w-0">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-green-700 sm:text-sm">India-first emergency network</p>
          <h1 className="mt-4 max-w-3xl text-[2.1rem] font-black leading-[1.06] tracking-tight text-slate-950 sm:text-5xl lg:text-5xl xl:text-[3.75rem]">
            Rescue should feel fast, human, and trusted.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-700 sm:mt-6 sm:text-lg sm:leading-8">
            NEST helps people who find injured, sick, abandoned, or distressed animals reach the right vet, NGO, rescuer, helpline, guide, or legal route quickly.
          </p>

          <LandingActionCards />

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 md:mt-8">
            {stats.map(([value, label]) => (
              <div key={label} className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
                <p className="text-3xl font-black text-green-700">{value}</p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-600">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative min-w-0 space-y-5">
          <div className="absolute inset-0 rounded-[2rem] bg-green-200/40 blur-3xl" />
          <div className="relative space-y-5">
            <LiveImpactFeed />
            <LandingMediaGrid />
          </div>
        </div>
      </section>

      <section className="border-y border-black/10 bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.18em] text-green-700">Live events and drives</p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950">Pinned by recent date, built for action</h2>
            </div>
            <Link href="/events" className="rounded-full border border-black/10 px-5 py-3 text-sm font-black text-slate-800 hover:bg-slate-50">
              View all events
            </Link>
          </div>

          <div className="mt-7 flex snap-x gap-5 overflow-x-auto pb-4">
            {publicEvents.map((event, index) => (
              <article key={event.id} className="min-w-[310px] max-w-[360px] snap-start overflow-hidden rounded-3xl border border-black/10 bg-white shadow-sm sm:min-w-[380px]">
                <div className="relative h-52 overflow-hidden">
                  <img src={event.image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <div className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-black text-green-800 shadow-sm">
                    {index === 0 ? 'Pinned today' : event.category}
                  </div>
                </div>
                <div className="p-5">
                  <p className="text-sm font-bold text-green-700">{formatEventDate(event.date)} · {event.mediaType}</p>
                  <h3 className="mt-2 text-xl font-black text-slate-950">{event.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-700">{event.description}</p>
                  <p className="mt-4 text-sm font-semibold text-slate-600">{event.location}</p>
                  <div className="mt-5 flex gap-2">
                    <Link href="/events" className="rounded-full bg-slate-950 px-4 py-2 text-sm font-black text-white hover:bg-slate-800">
                      RSVP
                    </Link>
                    <Link href="/partner-signup" className="rounded-full border border-black/10 px-4 py-2 text-sm font-black text-slate-800 hover:bg-slate-50">
                      Host event
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#eefaf1] py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.18em] text-green-700">Mumbai emergency surface</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950">More than two numbers when every minute matters</h2>
            <p className="mt-4 leading-7 text-slate-700">
              The visible list prioritises verified helplines first, then high-signal Mumbai hospital and clinic contacts marked for review.
            </p>
            <Link href="/helplines" className="mt-6 inline-flex rounded-full bg-green-700 px-5 py-3 text-sm font-black text-white hover:bg-green-800">
              Open helpline directory
            </Link>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {featuredHelplines.map((line) => (
              <article key={`${line.scope}-${line.phone}`} className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
                <p className="text-xs font-black uppercase tracking-wide text-blue-700">{line.scope}</p>
                <h3 className="mt-1 text-lg font-black text-slate-950">{line.name}</h3>
                <p className="mt-2 text-sm text-slate-600">{line.availability}</p>
                <a href={`tel:${line.phone}`} className="mt-4 inline-flex rounded-full bg-blue-700 px-4 py-2 text-sm font-black text-white hover:bg-blue-800">
                  Call {line.phone}
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.18em] text-green-700">Guides for the first 10 minutes</p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950">Clear steps before panic takes over</h2>
            </div>
            <Link href="/guides" className="rounded-full border border-black/10 px-5 py-3 text-sm font-black text-slate-800 hover:bg-slate-50">
              Browse guides
            </Link>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {featuredGuides.map((guide) => (
              <article key={guide.title} className="rounded-3xl border border-black/10 bg-[#f8fbf6] p-6">
                <p className="text-xs font-black uppercase tracking-wide text-green-700">{guide.category} · {guide.priority}</p>
                <h3 className="mt-2 text-xl font-black text-slate-950">{guide.title}</h3>
                <ol className="mt-4 space-y-2 text-sm leading-6 text-slate-700">
                  {guide.steps.slice(0, 3).map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-950 py-16 text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_1fr] lg:px-8">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.18em] text-green-300">How the portal works</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight">Public help outside. Simple controls inside.</h2>
            <p className="mt-4 leading-7 text-slate-300">
              Visitors get fast rescue guidance. Approved admins, NGOs, and organisers get a private dashboard to review requests, publish updates, manage events, and ask supporters for help when it matters.
            </p>
          </div>
          <div className="space-y-3">
            {adminFeatures.map((feature) => (
              <div key={feature} className="rounded-2xl border border-white/10 bg-white/6 p-4 text-sm font-semibold text-slate-100">
                {feature}
              </div>
            ))}
            <div className="flex flex-wrap gap-3 pt-3">
              <Link href="/auth/login?redirectTo=/admin/dashboard" className="rounded-full bg-white px-5 py-3 text-sm font-black text-slate-950 hover:bg-slate-100">
                Partner login
              </Link>
              <Link href="/partner-signup" className="rounded-full border border-white/20 px-5 py-3 text-sm font-black text-white hover:bg-white/10">
                Register NGO or organiser
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
