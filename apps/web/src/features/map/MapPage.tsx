export default function MapPage() {
  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
          /map
        </span>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Interactive Campus Map
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Pin-drop navigation for IIIT Allahabad hostels, gates, ATMs, and Jhalwa spots.
        </p>
      </div>

      <div className="flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
        <div>
          <p className="text-sm font-semibold text-slate-700">Map Canvas Ready</p>
          <p className="mt-1 text-xs text-slate-500">
            Week 2 map pins, walking routes, and layer filters will mount here.
          </p>
        </div>
      </div>
    </section>
  );
}
