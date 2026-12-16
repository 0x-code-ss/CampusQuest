import type { ReactNode } from 'react';
import hall from '../../../../../assets/sprites/admin-clocktower.png';
import bench from '../../../../../assets/sprites/campus-bench.png';
import chai from '../../../../../assets/sprites/kulhad-chai.png';
import book from '../../../../../assets/sprites/library-book.png';
import maggi from '../../../../../assets/sprites/maggi-bowl.png';
import sign from '../../../../../assets/sprites/campus-signpost.png';
import PixelIcon from '../../components/PixelIcon';
import { formatPriceRange, getPlaceStatus, type Place } from '../../lib/mockPlaces';

const artwork: Record<string, ReactNode> = {
  'bh1-nescafe-night-canteen': <img src={maggi} alt="" />,
  'jhalwa-chauraha-chai-corner': <img src={chai} alt="" />,
  'iiita-central-library-night-room': <img src={book} alt="" />,
  'muktaangan-open-air-theatre': <img src={bench} alt="" />,
  'admin-lecture-hall-complex': <img src={hall} alt="" />,
  'iiita-health-centre': (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges">
      <path fill="#202435" d="M3 1h10v4h2v10H1V5h2z" />
      <path fill="#fffdf1" d="M4 2h8v4h2v8H2V6h2z" />
      <path fill="#6ab6e7" d="M3 8h2v2H3zm8 0h2v2h-2zm-8 3h2v2H3zm8 0h2v2h-2z" />
      <path fill="#165483" d="M6 10h4v5H6z" />
      <path fill="#139568" d="M7 3h2v2h2v2H9v2H7V7H5V5h2z" />
    </svg>
  ),
  'saraswati-gate-medical-store': (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges">
      <path fill="#202435" d="M5 1h6v3h4v1h1v9h-1v1H1v-1H0V5h1V4h4z" />
      <path fill="#63ba9b" d="M6 2h4v2H6zM1 6h14v7H1z" />
      <path fill="#fffdf1" d="M2 5h12v9H2z" />
      <path fill="#139568" d="M7 6h2v2h2v2H9v2H7v-2H5V8h2z" />
      <path fill="#c1d8dc" d="M2 13h12v1H2z" />
    </svg>
  ),
};

const statusColors = {
  Open: 'text-open-green',
  Closed: 'text-closed-red',
  'Hours unlisted': 'text-muted',
};

export function PlaceBadges({ place }: { place: Place }) {
  const status = getPlaceStatus(place);
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold sm:text-sm">
      <span className="place-category">{place.category}</span>
      <span className={statusColors[status]}>
        <span className="mr-1.5 inline-block size-2 bg-current align-middle" />
        {status}
      </span>
    </span>
  );
}

export default function PlaceCard({ place, onSelect }: { place: Place; onSelect: () => void }) {
  return (
    <button
      type="button"
      className="place-card retro-card flex h-full w-full cursor-pointer items-center gap-3 p-3 text-left lg:gap-4 lg:p-4"
      data-place-category={place.category}
      aria-haspopup="dialog"
      onClick={onSelect}
    >
      <span className="place-art sprite" aria-hidden="true">
        {artwork[place.slug] ?? <img src={sign} alt="" />}
      </span>
      <span className="min-w-0 flex-1">
        <PlaceBadges place={place} />
        <span className="my-1.5 block text-base leading-tight font-bold text-pretty lg:text-xl">
          {place.name}
        </span>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm lg:text-base">
          <span className="flex items-center gap-1 text-muted [&_svg]:size-3.5">
            <PixelIcon name="pin" />
            {place.zone}
          </span>
          <strong>{formatPriceRange(place)}</strong>
        </span>
      </span>
      <svg
        aria-hidden="true"
        className="shrink-0"
        width="10"
        height="16"
        viewBox="0 0 10 16"
        fill="currentColor"
      >
        <path d="M0 0h4v3h3v3h3v4H7v3H4v3H0v-4h3V9h3V7H3V4H0z" />
      </svg>
    </button>
  );
}
