export default function ExplorePage() {
  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <span className="inline-flex rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
          /explore
        </span>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Explore Jhalwa &amp; IIITA
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Discover campus quests, hidden study corners, and verified local guides.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { title: 'Campus Landmarks', desc: 'CC3, Library, SAC, and academic blocks.' },
          { title: 'Active Quests', desc: 'Weekly scavenger challenges for freshers & seniors.' },
          { title: 'Student Tips', desc: 'Shortcut routes, Wi-Fi zones, and hostel essentials.' },
        ].map((card) => (
          <article key={card.title} className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="text-sm font-semibold text-slate-900">{card.title}</h3>
            <p className="mt-1 text-xs text-slate-600">{card.desc}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
