import building from '../../../../../assets/sprites/cc3-building.png';
import backpack from '../../../../../assets/sprites/fresher-backpack.png';
import scroll from '../../../../../assets/sprites/quest-scroll.png';
import PixelIcon from '../../components/PixelIcon';
import RetroButton from '../../components/RetroButton';
import RetroCard from '../../components/RetroCard';

const guide = [
  {
    title: 'Landmarks',
    icon: building,
    description: 'Three places to know in your first week on campus.',
    tip: 'Start with CC3, the library and the Student Activity Centre (SAC). Pick one as a meeting spot with your friends.',
  },
  {
    title: 'Active quests',
    icon: scroll,
    description: 'A three-stop scavenger hunt for your next free period.',
    tip: 'Find a chai stall, a quiet reading spot and a noticeboard with an event you’d go to. Take a different route back.',
  },
  {
    title: 'Student tips',
    icon: backpack,
    description: 'Keep your timetable handy when campus Wi-Fi drops.',
    tip: 'Before leaving the hostel, save a screenshot with your room numbers. Mark it as a favourite so you can find it in a hurry.',
  },
];

export default function ExplorePage({ onFindFood }: { onFindFood: () => void }) {
  return (
    <section>
      <RetroCard className="campus-banner">
        <div className="banner-copy">
          <span className="flex items-center gap-2 font-pixel text-[9px] uppercase sm:text-[11px]">
            <PixelIcon name="pin" /> IIIT Allahabad
          </span>
          <h2>Explore Jhalwa</h2>
          <p>
            Find your way to CC3, grab chai between classes and see where to get late-night Maggi.
          </p>
          <RetroButton variant="primary" onClick={onFindFood}>
            Find food spots <PixelIcon name="arrow" />
          </RetroButton>
        </div>
      </RetroCard>

      <h3 className="section-title">Field guide</h3>
      <div className="grid gap-5 has-[details[open]]:items-start md:grid-cols-3">
        {guide.map(({ title, icon, description, tip }) => (
          <RetroCard key={title} as="article" className="guide-card p-0">
            <details>
              <summary>
                <img className="sprite w-14" src={icon} alt="" />
                <span className="guide-title">{title}</span>
                <span className="text-muted">{description}</span>
              </summary>
              <p>{tip}</p>
            </details>
          </RetroCard>
        ))}
      </div>
    </section>
  );
}
