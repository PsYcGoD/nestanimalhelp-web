'use client';

import { useEffect, useState } from 'react';
import { fallbackLiveUpdates, getLiveUpdates, type LiveUpdateItem, type LiveUpdateType } from '@/lib/landing-content';

const typeStyles: Record<LiveUpdateType, string> = {
  rescue: 'bg-red-50 text-red-700',
  review: 'bg-blue-50 text-blue-700',
  event: 'bg-purple-50 text-purple-700',
  volunteer: 'bg-green-50 text-green-700',
  ngo: 'bg-teal-50 text-teal-700',
  emergency: 'bg-rose-50 text-rose-700',
  admin: 'bg-slate-100 text-slate-700',
};

function formatTime(value: string) {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

export default function LiveImpactFeed() {
  const [updates, setUpdates] = useState<LiveUpdateItem[]>(fallbackLiveUpdates);

  useEffect(() => {
    let active = true;

    async function loadUpdates() {
      const nextUpdates = await getLiveUpdates(8);
      if (active) setUpdates(nextUpdates);
    }

    loadUpdates();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="min-w-0 overflow-hidden rounded-3xl border border-black/10 bg-white/90 p-4 shadow-xl shadow-green-950/8 sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-green-700">Live rescue pulse</p>
          <h2 className="mt-1 text-xl font-black tracking-tight text-slate-950 sm:text-2xl">Recent help, reviews, and rescue movement</h2>
        </div>
        <span className="rounded-full bg-green-700 px-3 py-1 text-xs font-black text-white">Live</span>
      </div>

      <div className="mt-4 flex max-w-full snap-x gap-3 overflow-x-auto pb-2 sm:mt-5">
        {updates.map((item) => (
          <article key={item.id} className="min-w-[225px] snap-start rounded-2xl border border-black/10 bg-[#f8fbf6] p-4 sm:min-w-[245px] lg:min-w-[205px] xl:min-w-[210px]">
            <div className="flex items-center justify-between gap-2">
              <span className={`rounded-full px-2.5 py-1 text-xs font-black uppercase ${typeStyles[item.type] || typeStyles.admin}`}>
                {item.type}
              </span>
              {item.isPinned && <span className="text-xs font-bold text-green-700">Pinned</span>}
            </div>
            <h3 className="mt-3 text-base font-black leading-5 text-slate-950">{item.title}</h3>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-700">{item.description}</p>
            <div className="mt-4 text-xs font-semibold text-slate-500">
              <p>{item.city}</p>
              <p>{formatTime(item.occurredAt)}</p>
              {item.organisationName && <p className="mt-1 text-green-800">{item.organisationName}</p>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
