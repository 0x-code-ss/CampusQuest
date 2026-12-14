export default function AdminPage() {
  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5 shadow-xs">
        <span className="inline-flex rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-medium text-white">
          /admin • Moderator Only
        </span>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Moderator Console</h2>
        <p className="mt-1 text-sm text-slate-700">
          Review community location submissions, verify campus updates, and manage quests.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="text-sm font-semibold text-slate-900">Pending Spot Approvals</h3>
          <p className="mt-1 text-xs text-slate-500">Moderation queue module mounts here.</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="text-sm font-semibold text-slate-900">Quest Management</h3>
          <p className="mt-1 text-xs text-slate-500">Create and schedule campus challenges.</p>
        </article>
      </div>
    </section>
  );
}
