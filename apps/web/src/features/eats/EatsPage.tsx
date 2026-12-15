import { PLACE_CATEGORIES } from '@campusquest/shared';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import cart from '../../../../../assets/sprites/jhalwa-juice-cart.png';
import cat from '../../../../../assets/sprites/campus-cat.png';
import RetroCard from '../../components/RetroCard';
import { mockPlaces, sampleTimeLabel, type Place } from '../../lib/mockPlaces';
import PlaceCard from './PlaceCard';
import PlaceDetailSheet from './PlaceDetailSheet';
import './eats.css';

const filters = ['All', ...PLACE_CATEGORIES];

export default function EatsPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState<Place | null>(null);
  const sheet = useRef<HTMLDialogElement>(null);

  const search = query.trim().toLowerCase();
  const results = mockPlaces.filter((place) => {
    if (category !== 'All' && place.category !== category) return false;
    if (!search) return true;

    const items = place.items.map((item) => item.name);
    return [place.name, place.zone, place.address, ...items].some((field) =>
      field.toLowerCase().includes(search),
    );
  });

  function showPlace(place: Place) {
    // Give the native dialog its accessible name before it receives focus.
    flushSync(() => setSelected(place));
    sheet.current?.showModal();
  }

  return (
    <section aria-labelledby="eats-title">
      <RetroCard className="eats-banner relative flex items-center overflow-hidden">
        <div className="relative">
          <h2 id="eats-title" className="text-base sm:text-xl lg:text-2xl">
            Campus &amp; Jhalwa Eats
          </h2>
          <p className="mt-2 hidden font-medium md:block lg:text-lg">
            Find a bite, a study spot or everyday essentials.
          </p>
        </div>
        <img className="sprite eats-cart" src={cart} alt="" />
        <img className="sprite eats-cat" src={cat} alt="" />
      </RetroCard>

      <div role="search" className="mt-6 flex items-center gap-2 sm:flex-wrap sm:gap-4">
        <label className="eats-search flex min-h-11 min-w-0 flex-1 items-center gap-2 border-2 border-pixel bg-card px-3 sm:basis-60">
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="shrink-0 text-muted"
          >
            <circle cx="7" cy="7" r="5.5" />
            <path d="m11 11 6 6" />
          </svg>
          <input
            type="search"
            aria-label="Search places, menu items or areas"
            placeholder="Search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-w-0 flex-1 py-2 placeholder:text-muted focus-visible:outline-none"
          />
        </label>
        <select
          aria-label="Category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="min-h-11 max-w-[42%] border-2 border-pixel bg-card px-2 font-bold capitalize sm:hidden"
        >
          {filters.map((filter) => (
            <option key={filter} value={filter}>
              {filter === 'All' ? 'All types' : filter}
            </option>
          ))}
        </select>
        <div role="group" aria-label="Category" className="hidden flex-wrap gap-2 sm:flex">
          {filters.map((filter) => (
            <button
              type="button"
              key={filter}
              aria-pressed={category === filter}
              onClick={() => setCategory(filter)}
              className="eats-filter min-h-11 cursor-pointer border-2 border-pixel bg-card px-3.5 font-bold capitalize"
            >
              {filter}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-5 mb-3 flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="font-bold">
          {results.length} {results.length === 1 ? 'place' : 'places'}
        </p>
        <p className="text-xs font-medium text-muted sm:text-sm">{sampleTimeLabel}</p>
      </div>
      {results.length ? (
        <ul className="grid gap-4 md:grid-cols-2 lg:gap-5">
          {results.map((place) => (
            <li key={place.slug}>
              <PlaceCard place={place} onSelect={() => showPlace(place)} />
            </li>
          ))}
        </ul>
      ) : (
        <RetroCard className="text-center">
          <p className="font-bold">No places match your search.</p>
          <button
            type="button"
            className="mt-2 min-h-11 cursor-pointer underline underline-offset-4"
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
          >
            Clear search and filters
          </button>
        </RetroCard>
      )}
      <PlaceDetailSheet ref={sheet} place={selected} />
    </section>
  );
}
