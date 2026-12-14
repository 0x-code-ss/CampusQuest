import RetroCard from './RetroCard';

interface CampusBannerProps {
  icon: string;
  title: string;
  children: string;
}

export default function CampusBanner({ icon, title, children }: CampusBannerProps) {
  return (
    <RetroCard className="mb-6 flex items-center gap-4 bg-sky sm:gap-8 sm:p-8">
      <img className="sprite w-12 shrink-0 sm:w-20" src={icon} alt="" />
      <div>
        <h2 className="text-sm sm:text-xl">{title}</h2>
        <p className="mt-2 max-w-prose font-medium">{children}</p>
      </div>
    </RetroCard>
  );
}
