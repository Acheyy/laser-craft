import romaniaSheet from '~/assets/romania.svg?no-inline'
import romania from '~/data/romania.gen.json'

// Romania cut from plywood, the counties engraved on it and Dolj set in from
// amber acrylic; the couriers' ways start from Craiova. The borders are drawn
// from public map data by scripts/romania-map.py. As the map scrolls into view
// the laser goes round it, then the ways are drawn (.map-* in app.css); at
// rest everything is there.
const { width, height, outline, dolj, towns } = romania
const { Craiova: home, ...others } = towns

const ways = Object.values(others).map(([x, y], index) => {
  const [dx, dy] = [x - home[0], y - home[1]]
  // Bent to the left of the way, so none runs over another
  const bend = 0.16
  const control = [home[0] + dx / 2 + dy * bend, home[1] + dy / 2 - dx * bend]
  return {
    d: `M${home[0]} ${home[1]}Q${control.map(Math.round).join(' ')} ${x} ${y}`,
    x,
    y,
    index,
  }
})

export function DeliveryMap({ className = '' }: { className?: string }) {
  return (
    <figure
      role="img"
      aria-label="Harta României, cu județul Dolj și orașul Craiova marcate; din Craiova pleacă trasee spre toată țara."
      className={`delivery-map relative ${className}`}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <img
        src={romaniaSheet}
        alt=""
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        className="map-sheet absolute inset-0 h-full w-full"
      />
      <svg
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true"
        className="absolute inset-0 h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id="map-amber" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#ffc53d" />
            <stop offset="1" stopColor="#f97316" />
          </linearGradient>
        </defs>
        <path d={outline} pathLength={1} className="map-cut" />
        <g className="map-dolj">
          <path d={dolj} fill="#3b1f08" transform="translate(5 7)" opacity="0.55" />
          <path d={dolj} fill="url(#map-amber)" stroke="#fff1c4" strokeWidth="3" strokeLinejoin="round" />
        </g>
        <g fill="none" stroke="#431407" strokeWidth="4.5" strokeLinecap="round">
          {ways.map((way) => (
            <path
              key={way.d}
              d={way.d}
              pathLength={1}
              className="map-way"
              style={{ '--way': way.index } as React.CSSProperties}
            />
          ))}
        </g>
        {ways.map((way) => (
          <circle
            key={way.d}
            cx={way.x}
            cy={way.y}
            r="8"
            fill="#431407"
            className="map-town"
            style={{ '--way': way.index } as React.CSSProperties}
          />
        ))}
        <circle cx={home[0]} cy={home[1]} r="15" fill="#fff" stroke="#431407" strokeWidth="7" />
        <text x={home[0]} y={home[1] + 62} textAnchor="middle" className="map-label font-display font-bold">
          Craiova
        </text>
      </svg>
    </figure>
  )
}
