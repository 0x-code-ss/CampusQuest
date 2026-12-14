import building from '../../../../../assets/sprites/cc3-building.png';
import compass from '../../../../../assets/sprites/explorer-compass.png';
import CampusBanner from '../../components/CampusBanner';
import RetroButton from '../../components/RetroButton';
import RetroCard from '../../components/RetroCard';

export default function MapPage({ onFindFood }: { onFindFood: () => void }) {
  return (
    <section>
      <CampusBanner icon={compass} title="Interactive Campus Map">
        Get to know the hostels, gates, ATMs and food stops around Jhalwa.
      </CampusBanner>
      <RetroCard className="flex flex-wrap items-center gap-5">
        <img className="sprite w-16" src={building} alt="" />
        <div className="min-w-0 flex-1 basis-52">
          <h3>Map coming soon</h3>
          <p className="mt-2 text-muted">
            Walking routes, campus pins and filters will appear here.
          </p>
        </div>
        <RetroButton variant="primary" onClick={onFindFood}>
          Find food spots
        </RetroButton>
      </RetroCard>
    </section>
  );
}
