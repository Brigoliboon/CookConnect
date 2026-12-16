import { animate } from "framer-motion"

export const flightDuration = 0.68

function visibleCenter(element: Element) {
  const { left, top, width, height } = element.getBoundingClientRect()
  const x = left + width / 2
  const y = top + height / 2
  if (!width || !height || x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) return null
  return { x, y }
}

export function flyMealToCart(card: HTMLElement | null, button: HTMLButtonElement) {
  const photo = card?.querySelector("img")
  if (!photo?.naturalWidth || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

  // The mobile order bar mounts on the first successful add.
  requestAnimationFrame(() => {
    if (!photo.isConnected) return
    const start = visibleCenter(photo) ?? visibleCenter(button)
    const target =
      Array.from(document.querySelectorAll('[data-cart-target="order"]')).find(visibleCenter) ??
      Array.from(document.querySelectorAll('[data-cart-target="nav"]')).find(visibleCenter)
    const end = target && visibleCenter(target)
    if (!start || !target || !end) return

    const copy = new Image()
    copy.alt = ""
    copy.src = photo.currentSrc || photo.src
    copy.className =
      "pointer-events-none fixed left-0 top-0 z-[100] size-16 rounded-full border-2 border-white bg-white object-cover shadow-xl"
    copy.setAttribute("aria-hidden", "true")
    copy.style.left = `${start.x - 32}px`
    copy.style.top = `${start.y - 32}px`
    document.body.append(copy)

    const dx = end.x - start.x
    const dy = end.y - start.y
    // Bend vertical flights toward the middle of the screen, away from the edges.
    const vertical = Math.abs(dy) > Math.abs(dx)
    const bend = Math.min(96, Math.hypot(dx, dy) * 0.24)
    const side = start.x < window.innerWidth / 2 ? 1 : -1
    animate(0, 1, {
      duration: flightDuration,
      ease: [0.35, 0, 0.65, 1],
      onUpdate(progress) {
        const arc = 4 * progress * (1 - progress)
        const x = dx * progress + (vertical ? side * bend * arc : 0)
        const y = dy * progress - (vertical ? 0 : Math.min(bend, start.y / 2) * arc)
        copy.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${1 - 0.78 * progress})`
        copy.style.opacity = String(Math.min(1, (1 - progress) * 6))
      },
      onComplete() {
        copy.remove()
        if (target.isConnected) animate(target, { scale: [1, 1.3, 1] }, { duration: 0.26 })
      },
    })
  })
}
