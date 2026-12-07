// 摘自 0nlyType lib/roll.ts（MIT）：只留 Copy 用到的 roll，数字滚动 createDigitRoll 没带
// Roll: the old text leaves one way and the new text arrives from the other,
// like a counter turning over. dir 1 counts up (out the top, in from below);
// -1 counts down. With reduced motion the text simply changes.
const turns = new WeakMap<Element, () => void>()
const still = () => typeof matchMedia === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches

export function roll(el: HTMLElement, apply: () => void, dist = "0.7em", dir: 1 | -1 = 1) {
  turns.get(el)?.()
  let live = true
  let motion: Animation | undefined
  const cancel = () => {
    live = false
    motion?.cancel()
    if (turns.get(el) === cancel) turns.delete(el)
  }
  turns.set(el, cancel)
  if (still() || !el.animate) {
    apply()
    cancel()
    return cancel
  }
  const up = `-${dist}`
  const down = dist
  motion = el.animate([{ opacity: 1, translate: "0 0" }, { opacity: 0, translate: `0 ${dir > 0 ? up : down}` }], {
    duration: 160,
    easing: "cubic-bezier(.65,0,.35,1)",
    fill: "forwards",
  })
  motion.finished.then(() => {
    if (!live) return
    apply()
    motion?.cancel()
    motion = el.animate([{ opacity: 0, translate: `0 ${dir > 0 ? down : up}` }, { opacity: 1, translate: "0 0" }], {
      duration: 320,
      easing: "cubic-bezier(.16,1,.3,1)",
      fill: "forwards",
    })
    motion.finished.then(cancel, () => {})
  }, () => {})
  return cancel
}
