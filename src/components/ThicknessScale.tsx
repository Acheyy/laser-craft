// The thickest acrylic the workshop cuts, seen from the side, next to a
// 50-bani coin at the same scale. All units are millimetres, so the drawing
// can't be out of scale.
const THICKNESS = 25
// National Bank of Romania, 50 bani (2005 issue)
const COIN = 23.75

export function ThicknessScale() {
  const view = { width: 120, height: 62 }
  const floor = 45
  const slab = { x: 12, width: 58 }
  const coin = { cx: 93, cy: floor - COIN / 2 }
  const label = 'fill-zinc-700 font-sans text-[4.6px] font-semibold sm:text-[4px]'
  return (
    <figure>
      <svg
        viewBox={`0 0 ${view.width} ${view.height}`}
        role="img"
        aria-label="Plexiglas gros de 25 mm, văzut din lateral, lângă o monedă de 50 de bani, la aceeași scară."
        className="block w-full rounded-2xl bg-white ring-1 ring-inset ring-paper-line"
      >
        <defs>
          <linearGradient id="acrylic-edge" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.1" stopColor="#b8cedb" />
            <stop offset="0.5" stopColor="#e4eef3" />
            <stop offset="0.9" stopColor="#93adbe" />
            <stop offset="1" stopColor="#ffffff" />
          </linearGradient>
          <linearGradient id="acrylic-shine" x1="0" x2="1" y1="0" y2="0.6">
            <stop offset="0.3" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.4" stopColor="#fff" stopOpacity="0.75" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="coin" cx="0.38" cy="0.32" r="0.8">
            <stop offset="0" stopColor="#f3dfa2" />
            <stop offset="0.6" stopColor="#c9a24a" />
            <stop offset="1" stopColor="#8a6a26" />
          </radialGradient>
        </defs>
        <path d={`M0 ${floor}H${view.width}`} className="stroke-zinc-300" strokeWidth="0.4" />
        {[['acrylic-edge'], ['acrylic-shine']].map(([fill]) => (
          <rect
            key={fill}
            x={slab.x}
            y={floor - THICKNESS}
            width={slab.width}
            height={THICKNESS}
            rx="0.6"
            fill={`url(#${fill})`}
            stroke={fill === 'acrylic-edge' ? '#7f9aab' : 'none'}
            strokeWidth="0.3"
          />
        ))}
        <path
          d={`M6 ${floor}V${floor - THICKNESS}M4.4 ${floor}h3.2M4.4 ${floor - THICKNESS}h3.2`}
          fill="none"
          strokeWidth="0.45"
          className="stroke-orange-600"
        />
        <text x={slab.x} y={floor - THICKNESS - 3.4} className="fill-zinc-900 font-display text-[8px] font-bold">
          25 mm
        </text>
        <circle {...coin} r={COIN / 2} fill="url(#coin)" />
        <circle {...coin} r={COIN / 2 - 1.3} fill="none" stroke="#8a6a26" strokeOpacity="0.55" strokeWidth="0.35" />
        <text
          x={coin.cx}
          y={coin.cy + 2.7}
          textAnchor="middle"
          fill="#6b4f17"
          className="font-display text-[8px] font-bold"
        >
          50
        </text>
        <text x={slab.x + slab.width / 2} y={floor + 7} textAnchor="middle" className={label}>
          plexiglas, din lateral
        </text>
        <text x={coin.cx} y={floor + 7} textAnchor="middle" className={label}>
          50 de bani
        </text>
      </svg>
      <figcaption className="mt-3 text-sm leading-relaxed text-zinc-600">
        Cel mai gros plexiglas pe care îl tăiem, 25&nbsp;mm, lângă o monedă de 50&nbsp;de&nbsp;bani,
        la aceeași scară.
      </figcaption>
    </figure>
  )
}
