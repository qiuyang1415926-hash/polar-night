export default function Loading() {
  return <section className="route-loading" role="status" aria-label="正在加载内容">
    <span className="sr-only">正在加载内容…</span>
    <div className="route-loading-title" />
    <div className="route-loading-line" />
    <div className="route-loading-panel" />
  </section>;
}
