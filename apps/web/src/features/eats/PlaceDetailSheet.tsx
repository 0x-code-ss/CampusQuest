import type { PlaceHourInput } from '@campusquest/shared';
import { useRef, type Ref } from 'react';
import canteen from '../../../../../assets/sprites/night-canteen.png';
import cart from '../../../../../assets/sprites/jhalwa-juice-cart.png';
import sign from '../../../../../assets/sprites/campus-signpost.png';
import cat from '../../../../../assets/sprites/campus-cat.png';
import scroll from '../../../../../assets/sprites/quest-scroll.png';
import PixelIcon from '../../components/PixelIcon';
import {
  days,
  formatTime,
  formatPriceRange,
  sampleTimeLabel,
  type Place,
} from '../../lib/mockPlaces';
import { PlaceBadges } from './PlaceCard';

function timeRange(row: PlaceHourInput | undefined) {
  if (!row) return 'Not listed';
  if (row.isClosed) return 'Closed';
  if (row.openTime === '00:00' && row.closeTime === '23:59') return '24 hours';
  const hours = `${formatTime(row.openTime)} – ${formatTime(row.closeTime)}`;
  return row.crossesMidnight ? `${hours} (+1 day)` : hours;
}

function OpeningHours({ hours }: { hours: PlaceHourInput[] }) {
  const grouped = new Map<string, string[]>();
  days.forEach((day, index) => {
    const range = timeRange(hours.find((row) => row.dayOfWeek === index));
    grouped.set(range, [...(grouped.get(range) ?? []), day]);
  });
  return (
    <dl className="space-y-1 text-sm sm:text-base">
      {Array.from(grouped, ([range, names]) => (
        <div key={range} className="flex flex-wrap justify-between gap-x-3">
          <dt className="text-muted">{names.length === 7 ? 'Daily' : names.join(', ')}</dt>
          <dd className="font-semibold">{range}</dd>
        </div>
      ))}
    </dl>
  );
}

function PlaceHeader({ place }: { place: Place }) {
  const foodStall = place.zone === 'Jhalwa' ? cart : canteen;
  const landmark = place.category === 'food' ? foodStall : sign;
  return (
    <div className="place-scene sprite relative flex shrink-0 items-end border-b-[3px] border-pixel px-4 pb-1.5">
      <img className="h-3/4 max-h-24" alt="" src={landmark} />
      <img className="h-1/3 max-h-10" alt="" src={cat} />
      <form method="dialog" className="absolute top-3 right-3">
        <button
          type="submit"
          aria-label="Close place details"
          className="place-close grid size-11 cursor-pointer place-items-center border-2"
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 12 12" fill="currentColor">
            <path d="M0 0h3v2h2v2h2V2h2V0h3v3h-2v2H8v2h2v2h2v3H9v-2H7V8H5v2H3v2H0V9h2V7h2V5H2V3H0z" />
          </svg>
        </button>
      </form>
    </div>
  );
}

function PlaceDetails({ place }: { place: Place }) {
  return (
    <>
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <PlaceBadges place={place} />
          <strong>{formatPriceRange(place)}</strong>
        </div>
        <h2 id="place-title" className="my-2 font-body text-2xl leading-tight font-bold">
          {place.name}
        </h2>
        <p className="flex items-start gap-1.5 text-sm font-medium text-muted [&_svg]:w-4 [&_svg]:shrink-0">
          <PixelIcon name="pin" />
          {place.address}
        </p>
        <p className="mt-3 text-sm sm:text-base">{place.description}</p>
      </div>
      <section>
        <h3>
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 16 16"
            fill="currentColor"
            fillRule="evenodd"
          >
            <path d="M4 0h8v2h2v2h2v8h-2v2h-2v2H4v-2H2v-2H0V4h2V2h2zM4 4H2v8h2v2h8v-2h2V4h-2V2H4zM7 4h2v4h3v2H7z" />
          </svg>
          Hours
          <span className="ml-auto font-body text-xs font-medium text-muted">
            {sampleTimeLabel}
          </span>
        </h3>
        <OpeningHours hours={place.hours} />
      </section>
      {place.items.length > 0 && (
        <section>
          <h3>
            <PixelIcon name="eats" />
            {place.category === 'food' ? 'Menu' : 'Items'}
          </h3>
          <ul className="space-y-2 text-sm sm:text-base">
            {place.items.map((item) => (
              <li key={item.id} className="flex items-baseline gap-2">
                <span>{item.name}</span>
                <span className="flex-1 border-b-2 border-dotted border-pixel/30" />
                <strong>₹{item.priceInr}</strong>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section>
        <h3>
          <img className="sprite w-6" src={scroll} alt="" /> Campus Lore
        </h3>
        <p className="text-sm text-muted">Stories and photos coming soon.</p>
        <div className="mt-2 flex flex-wrap gap-3">
          <button type="button" disabled>
            + Add Lore
          </button>
          <button type="button" disabled>
            + Add Photo
          </button>
        </div>
      </section>
    </>
  );
}

interface SheetProps {
  ref?: Ref<HTMLDialogElement>;
  place: Place | null;
}

export default function PlaceDetailSheet({ ref, place }: SheetProps) {
  const content = useRef<HTMLDivElement>(null);

  return (
    <dialog
      ref={ref}
      className="place-sheet fixed m-0 max-h-none max-w-none overflow-hidden border-pixel bg-card text-ink"
      aria-labelledby="place-title"
      onToggle={(event) => {
        if (event.currentTarget.open) content.current?.scrollTo(0, 0);
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {place && (
        <div
          className="place-panel flex h-full flex-col wrap-anywhere"
          data-place-category={place.category}
        >
          <PlaceHeader place={place} />
          <div
            ref={content}
            role="region"
            aria-label="Place information"
            className="place-info flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6"
            tabIndex={0}
          >
            <PlaceDetails place={place} />
          </div>
          <footer className="place-actions grid grid-cols-2 gap-3 border-t-2 border-pixel bg-surface p-3 sm:p-4">
            <button type="button" disabled>
              <PixelIcon name="map" />
              Show on Map
            </button>
            <button type="button" disabled>
              <PixelIcon name="explore" />
              Visit in Game
            </button>
          </footer>
        </div>
      )}
    </dialog>
  );
}
