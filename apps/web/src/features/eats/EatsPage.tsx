export default function EatsPage() {
  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
          /eats
        </span>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Campus &amp; Jhalwa Eats
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Canteens, late-night maggi points, and budget-friendly spots rated by students.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {[
          { name: 'Night Canteen', tag: 'Open Late • On Campus' },
          { name: 'Jhalwa Food Lane', tag: 'Budget Picks • 5 min walk' },
        ].map((spot) => (
          <article key={spot.name} className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="text-sm font-semibold text-slate-900">{spot.name}</h3>
            <p className="mt-1 text-xs text-slate-500">{spot.tag}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
