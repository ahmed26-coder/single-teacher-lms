export default function Loading() {
  return (
    <main className="page">
      <div className="wrap stack" aria-busy="true" aria-label="Loading">
        <div className="skeleton h-8 w-48" />
        <div className="skeleton h-44" />
        <div className="grid-cards mt-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card p-4 stack">
              <div className="skeleton aspect-video" />
              <div className="skeleton h-5" />
              <div className="skeleton h-4 w-2/3" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
