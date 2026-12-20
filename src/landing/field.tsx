export function Field({ lines = false }: { lines?: boolean }) {
  return <div className="meniscus-field" aria-hidden="true">
    {lines && Array.from({ length: 15 }, (_, index) => <i key={index} />)}
  </div>
}
