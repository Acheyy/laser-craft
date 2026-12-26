import { Link } from '@tanstack/react-router'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from '~/components/Icon'
import { ResponsiveImage } from '~/components/ResponsiveImage'
import { WorkAction, workElementId } from '~/components/WorkWall'
import { buttonClass, textLinkDark } from '~/components/ui'
import { type WorkEntry, workEntries } from '~/data/portfolio'
import { formatSize } from '~/data/shop'

const count = workEntries.length

const showTile = (work: WorkEntry) =>
  document
    .getElementById(workElementId(work.id))
    ?.scrollIntoView({ block: 'center', behavior: 'instant' })

// The photos of the portfolio one at a time, as large as the screen allows: a
// modal <dialog>, so the browser supplies the focus trap, Esc and Android's
// Back. The photos are a row that scrolls sideways and snaps, so a swipe is
// the browser's own; the buttons and the arrow keys scroll the same row.
export function WorkViewer({ work, onClose }: { work: WorkEntry; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const row = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const opened = workEntries.indexOf(work)
  const [index, setIndex] = useState(opened)
  // The photo a button is scrolling to: until it arrives, the photos passing
  // by don't count as chosen.
  const goal = useRef<number | null>(null)
  const openedAt = useRef(0)
  const latest = useRef(index)
  latest.current = index
  const shown = workEntries[index]

  const scrollTo = (target: number, behavior: ScrollBehavior) => {
    const element = row.current!
    element.scrollTo({ left: target * element.clientWidth, behavior })
  }

  const go = (target: number) => {
    if (target < 0 || target >= count || target === index) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    goal.current = still ? null : target
    setIndex(target)
    scrollTo(target, still ? 'instant' : 'smooth')
  }

  // The focus starts on the photo, where the arrow keys work. The tapped link
  // gives its focus up first: on closing, Safari and Firefox would scroll the
  // page as they give it back. onClose does that instead.
  useLayoutEffect(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    dialog.current!.showModal()
    openedAt.current = Date.now()
    scrollTo(opened, 'instant')
    row.current!.focus({ preventScroll: true })
  }, [])

  // The link that had the focus is gone when a work has no order link
  useEffect(() => {
    if (!dialog.current!.contains(document.activeElement)) {
      row.current!.focus({ preventScroll: true })
    }
  }, [index])

  // The page behind keeps up with the photos, so that closing them, or coming
  // Back from a link in here, continues from the last one seen. Only once the
  // row has stopped: the router notes one scroll event in 100 ms, and the
  // row's would hide the page's.
  const moved = useRef(false)
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined)
  const onSettled = () => {
    // Stopped on its way to a photo
    if (goal.current !== null) {
      goal.current = null
      scrollTo(latest.current, 'instant')
    }
    if (latest.current !== opened) moved.current = true
    if (moved.current) showTile(workEntries[latest.current])
  }
  useEffect(() => () => clearTimeout(settle.current), [])

  // Another width (a turned phone) would leave the row between two photos, and
  // the page behind somewhere else
  useEffect(() => {
    const element = row.current!
    let width = element.clientWidth
    const observer = new ResizeObserver(() => {
      if (element.clientWidth === width) return
      width = element.clientWidth
      goal.current = null
      moved.current = true
      scrollTo(latest.current, 'instant')
    })
    observer.observe(element)
    // Back may only drop a #category from the address, which keeps this page
    const onPop = () => close()
    window.addEventListener('popstate', onPop)
    return () => {
      observer.disconnect()
      window.removeEventListener('popstate', onPop)
    }
  }, [])

  const close = () => dialog.current?.close()

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={() => {
        onClose()
        if (moved.current || index !== opened) showTile(shown)
        document
          .getElementById(workElementId(shown.id))
          ?.querySelector('a')
          ?.focus({ preventScroll: true })
      }}
      onClickCapture={(event) => {
        // The second half of the double tap that opened it would press
        // whatever lies under the finger here
        if (Date.now() - openedAt.current > 350) return
        event.preventDefault()
        event.stopPropagation()
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') go(index + 1)
        else if (event.key === 'ArrowLeft') go(index - 1)
        else return
        event.preventDefault()
      }}
      className="name-dialog work-viewer bg-slate-950 p-0 text-white"
    >
      <div className="work-viewer-grid">
        <div
          ref={row}
          role="region"
          aria-label="Fotografia"
          tabIndex={0}
          onScroll={(event) => {
            clearTimeout(settle.current)
            settle.current = setTimeout(onSettled, 250)
            const { scrollLeft, clientWidth } = event.currentTarget
            const at = scrollLeft / clientWidth
            if (goal.current !== null) {
              if (Math.abs(at - goal.current) < 0.02) goal.current = null
              return
            }
            const nearest = Math.min(count - 1, Math.max(0, Math.round(at)))
            if (nearest !== index) setIndex(nearest)
          }}
          onPointerDown={() => (goal.current = null)}
          onWheel={() => (goal.current = null)}
          className="min-h-0 min-w-0 snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] focus-visible:shadow-none! focus-visible:outline-offset-[-4px]!"
        >
          <ul className="flex h-full">
            {workEntries.map((entry, i) => (
              <li
                key={entry.id}
                aria-hidden={i === index ? undefined : true}
                className="flex h-full w-full shrink-0 snap-center snap-always items-center p-2 sm:p-4"
              >
                {/* The one on the screen and its neighbours */}
                {Math.abs(i - index) <= 1 && (
                  <ResponsiveImage
                    name={entry.image}
                    alt={entry.alt}
                    sizes="(min-width: 1024px) 75vh, 100vw"
                    loading="eager"
                    fetchPriority={i === index ? 'high' : 'auto'}
                    // Whole; but on an upright screen a wide piece would come
                    // out smaller than in its tile, so there the photo fills
                    // the width and loses its empty top and bottom
                    style={entry.position ? { objectPosition: entry.position } : undefined}
                    className={`h-full w-full object-contain ${
                      entry.wide
                        ? 'max-lg:portrait:max-h-[calc((100vw-1rem)*1.339)] max-lg:portrait:object-cover'
                        : ''
                    }`}
                  />
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="work-viewer-text">
          <div aria-live="polite">
            <h2
              id={titleId}
              className="font-sans text-lg leading-snug font-semibold tracking-normal sm:text-xl lg:font-display lg:text-3xl lg:leading-tight lg:font-bold"
            >
              {shown.title}
            </h2>
            <p className="mt-1 text-sm text-zinc-400 lg:mt-2 lg:text-base">
              {shown.material}
              {shown.shop && !shown.shop.sizeUnclear && ` · ${formatSize(shown.shop.size)}`}
            </p>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-zinc-200 lg:mt-4 lg:text-lg">
              {/* The shop's sentence says that the name can be chosen */}
              {(!shown.shop?.personalization && shown.description) || shown.shop?.summary}
            </p>
            <p className="sr-only">
              Lucrarea {index + 1} din {count}
            </p>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 lg:mt-6 lg:flex-col lg:items-start lg:gap-y-3">
            <WorkAction work={shown} className={buttonClass('primary', 'md')} />
            {/* The order button of a plaque already leads to that page */}
            {!shown.plaqueModel && (
              <Link
                to={shown.category.link.to}
                className={`inline-flex min-h-11 items-center text-[0.9375rem] ${textLinkDark}`}
              >
                {shown.unique ? 'Vedeți plăcuțele din plexiglas' : shown.category.link.label}
              </Link>
            )}
          </div>
          <div className="mt-auto flex items-center justify-between gap-3 pt-3 lg:justify-start">
            <ArrowButton label="Lucrarea anterioară" back off={index === 0} onClick={() => go(index - 1)} />
            <p aria-hidden="true" className="min-w-16 text-center text-sm tabular-nums text-zinc-400">
              {index + 1} din {count}
            </p>
            <ArrowButton
              label="Lucrarea următoare"
              off={index === count - 1}
              onClick={() => go(index + 1)}
            />
          </div>
        </div>
      </div>
      <button
        type="button"
        aria-label="Închideți"
        onClick={close}
        className="absolute top-[max(0.5rem,env(safe-area-inset-top))] right-[max(0.5rem,env(safe-area-inset-right))] inline-flex h-12 w-12 items-center justify-center rounded-xl bg-slate-950/70 text-white transition-colors hover:bg-slate-800"
      >
        <Icon name="close" className="h-6 w-6" />
      </button>
    </dialog>
  )
}

function ArrowButton({
  label,
  back = false,
  off,
  onClick,
}: {
  label: string
  back?: boolean
  off: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      // aria-disabled, not disabled: focus stays on the button at the end
      aria-disabled={off}
      aria-label={label}
      className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-white hover:bg-white hover:text-slate-950 aria-disabled:pointer-events-none aria-disabled:border-white/10 aria-disabled:text-zinc-600"
    >
      <Icon name="arrowRight" className={`h-5 w-5 ${back ? 'rotate-180' : ''}`} />
    </button>
  )
}
