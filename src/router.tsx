import { createRouter as createTanStackRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

export function createRouter() {
  const router = createTanStackRouter({
    routeTree,
    scrollRestoration: true,
    // Without it, the smooth scrolling of the #links (app.css) would also
    // glide through a page opened from the middle of another one, or Back
    scrollRestorationBehavior: 'instant',
  })

  // On a slow phone people scroll, or start typing, before the scripts are
  // ready; the router's first restore would then send them back to the top.
  if (typeof window !== 'undefined' && window.scrollY > 0) router.resetNextScroll = false

  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createRouter>
  }
}
