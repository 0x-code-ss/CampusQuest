import type { UserRole } from '../../components/Navbar';

interface ProfilePageProps {
  role: UserRole;
}

export default function ProfilePage({ role }: ProfilePageProps) {
  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <span className="inline-flex rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700">
          /profile
        </span>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Explorer Profile</h2>
        <p className="mt-1 text-sm text-slate-600">
          Track earned XP, discovered campus pins, and saved food spots.
        </p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700">
          <span>Active Role:</span>
          <span className="font-semibold capitalize text-indigo-700">{role}</span>
        </div>
      </div>
    </section>
  );
}
