import samosa from '../../../../../assets/sprites/jhalwa-samosa.png';
import maggi from '../../../../../assets/sprites/maggi-bowl.png';
import canteen from '../../../../../assets/sprites/night-canteen.png';
import CampusBanner from '../../components/CampusBanner';
import RetroCard from '../../components/RetroCard';

export default function EatsPage() {
  return (
    <section>
      <CampusBanner icon={maggi} title="Campus & Jhalwa Eats">
        Grab a quick samosa between lectures or meet friends for chai after class.
      </CampusBanner>
      <div className="grid gap-5 sm:grid-cols-2">
        <RetroCard as="article">
          <div className="mb-4 flex items-center justify-between gap-2">
            <img className="sprite w-14" src={canteen} alt="" />
            <span className="badge text-open-green">Open late</span>
          </div>
          <h3>Night Canteen</h3>
          <p className="mt-2 text-muted">On campus, for those late-night Maggi runs.</p>
        </RetroCard>
        <RetroCard as="article">
          <img className="sprite mb-4 w-14" src={samosa} alt="" />
          <h3>Jhalwa Food Lane</h3>
          <p className="mt-2 text-muted">Budget snacks about five minutes away on foot.</p>
        </RetroCard>
      </div>
    </section>
  );
}
