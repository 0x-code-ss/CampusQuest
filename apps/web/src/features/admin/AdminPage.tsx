import scroll from '../../../../../assets/sprites/quest-scroll.png';
import CampusBanner from '../../components/CampusBanner';
import RetroCard from '../../components/RetroCard';

export default function AdminPage() {
  return (
    <section>
      <CampusBanner icon={scroll} title="Moderator Console">
        Review student submissions and keep the campus guide up to date.
      </CampusBanner>
      <div className="grid gap-5 sm:grid-cols-2">
        <RetroCard as="article">
          <h3>Pending spots</h3>
          <p className="mt-2 text-muted">New locations will appear here for review.</p>
        </RetroCard>
        <RetroCard as="article">
          <h3>Quest management</h3>
          <p className="mt-2 text-muted">Create and schedule campus challenges here.</p>
        </RetroCard>
      </div>
    </section>
  );
}
