'use client';

import { useEffect, useState } from 'react';
import { fallbackLandingMedia, getLandingMedia, type LandingMediaItem } from '@/lib/landing-content';

export default function LandingMediaGrid() {
  const [items, setItems] = useState<LandingMediaItem[]>(fallbackLandingMedia);
  const [failedItems, setFailedItems] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;

    async function loadMedia() {
      const nextItems = await getLandingMedia();
      if (active) setItems(nextItems.slice(0, 4));
    }

    loadMedia();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="relative grid min-h-[340px] min-w-0 grid-cols-6 grid-rows-6 gap-2 sm:min-h-[500px] sm:gap-3 lg:min-h-[560px]">
      {items.map((item, index) => (
        <article
          key={item.id}
          className={`landing-image-card group relative overflow-hidden rounded-3xl border border-white/70 bg-white shadow-2xl shadow-green-950/10 ${
            index === 0
              ? 'col-span-4 row-span-3'
              : index === 1
                ? 'col-span-2 row-span-3'
                : index === 2
                  ? 'col-span-3 row-span-3'
                  : 'col-span-3 row-span-3'
          }`}
        >
          {item.mediaType === 'video' ? (
            <video src={item.src} className="h-full w-full object-cover" autoPlay muted loop playsInline />
          ) : (
            <img
              src={failedItems[item.id] ? fallbackLandingMedia[index % fallbackLandingMedia.length].src : item.src}
              alt={item.alt}
              className="h-full w-full object-cover"
              onError={() => setFailedItems((current) => ({ ...current, [item.id]: true }))}
            />
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 text-white sm:p-4">
            <p className="text-sm font-black sm:text-base">{item.title}</p>
            <p className="mt-1 line-clamp-2 text-[0.68rem] leading-4 text-white/82 sm:text-xs sm:leading-5">{item.caption}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
