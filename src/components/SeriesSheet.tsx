import heart from '~/assets/inima.svg?no-inline'

// "De la o singură piesă la serii mari": one real piece fills the sheet, and as
// it scrolls through the screen the view draws back until it is one of a whole
// sheet (.series-* in app.css). At rest, and without scroll animations, the
// whole sheet is there. Seven by five, so that one heart is exactly in the
// middle, where the view starts from. That one is also drawn at its full size
// and shrinks along with the rest, so it is sharp while it is large.
export function SeriesSheet({ className = '' }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="Inimi din plexiglas roz, tăiate după același contur"
      className={`series-sheet ${className}`}
    >
      <div className="series-tiles" style={{ backgroundImage: `url("${heart}")` }} />
      <div className="series-one" style={{ backgroundImage: `url("${heart}")` }} />
    </div>
  )
}
