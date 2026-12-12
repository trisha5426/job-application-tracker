const tiles = [
  { key: 'total', label: 'Total applications' },
  { key: 'active', label: 'Still active' },
  { key: 'interview', label: 'Interviews', from: 'byStatus' },
  { key: 'offer', label: 'Offers', from: 'byStatus' },
  { key: 'responseRate', label: 'Response rate', suffix: '%' },
]

export default function StatsBar({ stats }) {
  const value = (tile) => {
    if (!stats) return '-'
    const raw = tile.from ? stats[tile.from][tile.key] : stats[tile.key]
    return `${raw}${tile.suffix ?? ''}`
  }

  return (
    <section className="stats" aria-label="Summary">
      {tiles.map((tile) => (
        <div className="stat" key={tile.key}>
          <span className="stat-value">{value(tile)}</span>
          <span className="stat-label">{tile.label}</span>
        </div>
      ))}
    </section>
  )
}
