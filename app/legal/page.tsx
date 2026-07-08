'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fallbackLegalContent, loadLegalContent, type LegalContent } from '@/lib/legal-api';

const priorityHelp = [
  'If there is violence or immediate danger, call police first.',
  'If an animal is injured, get veterinary or rescue help before paperwork.',
  'If this is feeder harassment, document calmly and ask for a designated feeding spot process.',
];

export default function LegalPage() {
  const [content, setContent] = useState<LegalContent>(fallbackLegalContent);
  const [isLoadingLiveContent, setIsLoadingLiveContent] = useState(true);

  useEffect(() => {
    let mounted = true;

    loadLegalContent().then((legalContent) => {
      if (!mounted) return;
      setContent(legalContent);
      setIsLoadingLiveContent(false);
    });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 pb-24 md:pb-0">
      <div className="mx-auto max-w-6xl px-4 py-6 md:py-12">
        <Link href="/" className="text-sm font-semibold text-green-800 hover:underline">
          Back to home
        </Link>

        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs font-black uppercase tracking-wide text-green-700">India legal help</p>
            <span className={`rounded-full px-3 py-1 text-xs font-black ${
              content.source === 'supabase'
                ? 'bg-green-100 text-green-800'
                : 'bg-amber-100 text-amber-800'
            }`}>
              {isLoadingLiveContent
                ? 'Checking latest'
                : content.source === 'supabase'
                  ? 'Live legal content'
                  : 'Core legal guide'}
            </span>
          </div>
          <h1 className="mt-2 text-3xl font-black leading-tight text-gray-950 md:text-5xl">
            Feeder rights, cruelty complaints, and animal-law help
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-6 text-gray-700 md:text-base">
            Practical, source-backed guidance for people helping community animals in India. This is general information, not legal advice.
          </p>

          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {priorityHelp.map((item) => (
              <div key={item} className="rounded-xl border border-green-100 bg-green-50 p-4 text-sm font-semibold leading-6 text-green-950">
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6 grid gap-3 md:grid-cols-4">
          {content.quickCards.map((card) => (
            <a
              key={card.id}
              href={`#${card.id}`}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-green-300 hover:shadow-md"
            >
              <h2 className="text-lg font-black text-gray-950">{card.title}</h2>
              <p className="mt-2 text-sm leading-5 text-gray-600">{card.subtitle}</p>
              <p className="mt-4 text-sm font-black text-green-700">{card.action}</p>
            </a>
          ))}
        </section>

        <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950">
          Laws and local practice change. Police, courts, municipal officers, forest departments, and lawyers decide the final route. Use this page to organise facts, cite the right source, and ask for help clearly.
        </section>

        <div className="mt-8 space-y-6">
          {content.sections.map((section) => (
            <section id={section.id} key={section.id} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
              <div className="max-w-3xl">
                <p className="text-xs font-black uppercase tracking-wide text-green-700">Legal route</p>
                <h2 className="mt-2 text-2xl font-black text-gray-950 md:text-3xl">{section.title}</h2>
                <p className="mt-3 text-sm leading-6 text-gray-700 md:text-base">{section.summary}</p>
              </div>

              <div className="mt-6 grid gap-4 lg:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-4">
                  <h3 className="font-black text-gray-950">Use when</h3>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-gray-700">
                    {section.useWhen.map((item) => (
                      <li key={item}>- {item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-green-50 p-4">
                  <h3 className="font-black text-gray-950">Law points</h3>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-gray-700">
                    {section.lawPoints.map((item) => (
                      <li key={item}>- {item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-red-50 p-4">
                  <h3 className="font-black text-gray-950">Avoid</h3>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-gray-700">
                    {section.avoid.map((item) => (
                      <li key={item}>- {item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-slate-200 p-4">
                <h3 className="font-black text-gray-950">What to do now</h3>
                <ol className="mt-3 space-y-3 text-sm leading-6 text-gray-700">
                  {section.doNow.map((item, index) => (
                    <li key={item} className="flex gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-950 text-xs font-black text-white">
                        {index + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          ))}
        </div>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <p className="text-xs font-black uppercase tracking-wide text-green-700">Court and authority notes</p>
          <h2 className="mt-2 text-2xl font-black text-gray-950">Cases and official guidance that help feeders</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {content.caseNotes.map((item) => (
              <article key={item.title} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="font-black leading-6 text-gray-950">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-gray-700">{item.outcome}</p>
                <p className="mt-3 text-sm font-semibold leading-6 text-green-800">{item.practicalUse}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <p className="text-xs font-black uppercase tracking-wide text-green-700">Complaint template</p>
          <h2 className="mt-2 text-2xl font-black text-gray-950">Copy this structure into a police or authority complaint</h2>
          <div className="mt-5 rounded-xl bg-gray-950 p-4 text-sm leading-7 text-white">
            {content.complaintTemplate.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <p className="text-xs font-black uppercase tracking-wide text-green-700">Source documents</p>
          <h2 className="mt-2 text-2xl font-black text-gray-950">Open the real documents</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {content.sourceLinks.map((source) => (
              <a
                key={source.href}
                href={source.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-bold leading-6 text-green-800 hover:border-green-300 hover:bg-green-50"
              >
                {source.label}
              </a>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
