import type * as React from 'react'

// Moves focus to an element that is not focusable by itself (a page's H1, a
// hash section, main, the empty cart's heading). A tabindex added just for
// this is removed again on blur: left in place, any later click inside the
// element would make it the focus start again, and the next Tab would jump
// back to its top.
export function focusTarget(target: HTMLElement, options?: FocusOptions) {
  if (!target.hasAttribute('tabindex')) {
    target.setAttribute('tabindex', '-1')
    target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true })
  }
  target.focus(options)
}

// For number fields that start filled in: the typed number replaces the old one
// instead of joining it (30 after 20 would read 2030). Safari drops a selection
// made on focus right after the click event, so the tap that focused the field
// selects once more after that; a second tap places the cursor as usual.
let focusedByTap = false
export const selectOnFocus = {
  onPointerDown: (event: React.PointerEvent<HTMLInputElement>) => {
    focusedByTap = document.activeElement !== event.currentTarget
  },
  onFocus: (event: React.FocusEvent<HTMLInputElement>) => event.currentTarget.select(),
  onClick: (event: React.MouseEvent<HTMLInputElement>) => {
    if (!focusedByTap) return
    focusedByTap = false
    const field = event.currentTarget
    setTimeout(() => {
      if (document.activeElement === field) field.select()
    })
  },
}
