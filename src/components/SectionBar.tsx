import { useLinkProps } from '@tanstack/react-router'
import type * as React from 'react'
import { useEffect, useState } from 'react'
import { Container } from '~/components/ui'

export type BarSection = {
  // The section's element id, and the #anchor
  id: string
  label: string
  count: number
}

// Bar with the page's categories, pinned under the header while they scroll
// past (/magazin, /portofoliu). Plain anchor links, so it works without
// JavaScript; the script only marks the category in view. `children`: at the
// right end.
export function SectionBar({
  page,
  sections,
  unit,
  children,
}: {
  page: '/magazin' | '/portofoliu'
  sections: BarSection[]
  // What the counts count, for screen readers
  unit: string
  children?: React.ReactNode
}) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    // The category crossing a thin line a third of the way down the screen,
    // but always below this bar, where the category links land.
    const elements = sections
      .map(({ id }) => document.getElementById(id))
      .filter((section) => section !== null)
    const inBand = new Set<string>()
    let observer: IntersectionObserver | undefined
    const observe = () => {
      observer?.disconnect()
      inBand.clear()
      const line = Math.max(Math.round(window.innerHeight * 0.33), 120)
      observer = new IntersectionObserver(
        (entries) => {
          for (const { target, isIntersecting } of entries) {
            if (isIntersecting) inBand.add(target.id)
            else inBand.delete(target.id)
          }
          // Two can touch the line at a boundary: the lower one counts.
          setActive(sections.filter(({ id }) => inBand.has(id)).pop()?.id ?? null)
        },
        {
          rootMargin: `-${line}px 0px -${Math.max(0, window.innerHeight - line - 8)}px 0px`,
        },
      )
      for (const element of elements) observer.observe(element)
    }
    observe()
    window.addEventListener('resize', observe)
    return () => {
      window.removeEventListener('resize', observe)
      observer?.disconnect()
    }
  }, [sections])

  return (
    // Not pinned in very low windows (a phone on its side, strong zoom), where
    // it would take a quarter of what is left of the page
    <div className="z-30 border-b border-paper-line bg-white [@media(min-height:480px)]:sticky [@media(min-height:480px)]:top-16">
      <Container className="flex items-center justify-between gap-6">
        <nav aria-label="Categorii" className="-mx-2 min-w-0 sm:-mx-3">
          <ul className="flex overflow-x-auto [scrollbar-width:none]">
            {sections.map(({ id, label, count }) => (
              <li key={id} className="shrink-0">
                <SectionLink page={page} id={id} active={active === id}>
                  {label}
                  <span className="text-xs font-medium text-zinc-500 max-[359px]:hidden sm:text-sm">
                    {count}
                    <span className="sr-only"> {unit}</span>
                  </span>
                </SectionLink>
              </li>
            ))}
          </ul>
        </nav>
        {children}
      </Container>
    </div>
  )
}

// useLinkProps instead of <Link>: the router puts aria-current="page" on the
// link whose hash is in the address bar, after the caller's own props. These
// are places on this page, and the one marked is the one in view.
function SectionLink({
  page,
  id,
  active,
  children,
}: {
  page: '/magazin' | '/portofoliu'
  id: string
  active: boolean
  children: React.ReactNode
}) {
  const props = useLinkProps({
    to: page,
    hash: id,
    className:
      "relative flex min-h-12 items-center gap-1.5 px-2 text-sm font-semibold whitespace-nowrap text-zinc-600 transition-colors after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-amber-500 after:transition-transform after:duration-300 after:ease-out after:content-[''] forced-colors:after:bg-[Highlight] hover:text-zinc-900 focus-visible:shadow-[inset_0_0_0_4px_var(--color-slate-900)]! focus-visible:outline-offset-[-2px]! aria-[current=true]:text-zinc-900 aria-[current=true]:after:scale-x-100 sm:px-3 sm:text-base sm:after:inset-x-3",
  })
  return (
    <a {...props} aria-current={active ? 'true' : undefined}>
      {children}
    </a>
  )
}
