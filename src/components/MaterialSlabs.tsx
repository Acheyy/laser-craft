import { Link } from '@tanstack/react-router'
import type * as React from 'react'
import { textLinkDark } from '~/components/ui'
import { ACRYLIC_PRICE_PER_CM2, DPI, PRECISION, formatLei } from '~/data/business'

// The published maximum thicknesses as slabs drawn to one scale (app.css:
// height = mm × --slab-scale), with the laser's kerf through all of them. The
// numbers are text; the drawing is decorative and hidden from screen readers.
type Slab = {
  title: string
  to: '/taiere-laser-plexiglas' | '/servicii'
  hash?: string
  note?: string
  mm: number
  className: string
  // Scroll range in which the offcut drops: after the beam gets there
  drop: string
}

const slabs: Slab[] = [
  {
    title: 'Tăiere laser plexiglas',
    to: '/taiere-laser-plexiglas',
    note: `Precizie ${PRECISION}, preț\u00a0${formatLei(ACRYLIC_PRICE_PER_CM2)}/cm²`,
    mm: 25,
    className: 'slab-plexiglas',
    drop: 'contain 8% contain 20%',
  },
  {
    title: 'Placaj și MDF',
    to: '/servicii',
    hash: 'taiere-laser-lemn',
    mm: 20,
    className: 'slab-placaj',
    drop: 'contain 24% contain 36%',
  },
  {
    title: 'Lemn masiv',
    to: '/servicii',
    hash: 'taiere-laser-lemn',
    mm: 15,
    className: 'slab-lemn',
    drop: 'contain 40% contain 52%',
  },
]

export function MaterialSlabs() {
  return (
    <div>
      <div className="slab-stack relative">
        <ul className="space-y-6 sm:space-y-8">
          {slabs.map((slab) => (
            <li key={slab.title}>
              <div className="flex items-end justify-between gap-4">
                {/* Ends before the beam, which stands at 72% of the width */}
                <div className="max-w-[68%] min-w-0">
                  <h3 className="text-base font-semibold sm:text-lg">
                    <Link
                      to={slab.to}
                      hash={slab.hash}
                      activeOptions={{ includeHash: true }}
                      className={`inline-block py-1.5 ${textLinkDark}`}
                    >
                      {slab.title}
                    </Link>
                  </h3>
                  {slab.note && <p className="text-sm text-zinc-300">{slab.note}</p>}
                </div>
                {/* On two lines where the column is narrow, so the text
                    stays right of the beam. */}
                <p className="shrink-0 pb-1 text-right text-sm text-zinc-300">
                  <span className="block sm:inline lg:block xl:inline">până la</span>{' '}
                  <span className="font-display text-2xl leading-none font-bold text-white sm:text-3xl">
                    {slab.mm}&nbsp;mm
                  </span>
                </p>
              </div>
              <div
                aria-hidden="true"
                className="slab mt-2 mr-1 grid grid-cols-[72fr_28fr] gap-1"
                style={{ '--mm': slab.mm, '--drop': slab.drop } as React.CSSProperties}
              >
                <div className={`rounded-l-[3px] ${slab.className}`} />
                <div className={`slab-offcut translate-x-1 translate-y-1 rounded-r-[3px] ${slab.className}`} />
              </div>
            </li>
          ))}
        </ul>
        {/* The beam sits in the 4px kerf: 72% of the width left after the kerf
            and the 4px the offcut slides out. */}
        <div
          aria-hidden="true"
          className="slab-beam pointer-events-none absolute -top-2 bottom-0 left-[calc((100%-8px)*0.72+1px)] w-0.5 bg-gradient-to-b from-white via-amber-300 to-orange-500 shadow-[0_0_14px_3px_rgb(255_105_0/0.55)]"
        />
      </div>

      <div className="mt-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-white/15 pt-5">
        <h3 className="text-base font-semibold sm:text-lg">
          <Link to="/gravura-laser-craiova" className={`inline-block py-1.5 ${textLinkDark}`}>
            Gravură laser
          </Link>
        </h3>
        <p className="text-sm text-zinc-300 sm:text-base">
          pe lemn, sticlă, piele și plexiglas, până la {DPI}
        </p>
      </div>
    </div>
  )
}
