// Native scrolling controls the orbit. Both layers also work as static artwork.
export function mountStudio(root) {
  const orbit = root.querySelector('.earth-field')
  const screen = root.querySelector('.screen')
  const reduced = matchMedia('(prefers-reduced-motion:reduce)')
  const abort = new AbortController()
  const options = { signal: abort.signal, passive: true }
  let frame = 0
  function update() {
    frame = 0
    if (document.hidden || reduced.matches) return
    const rect = root.getBoundingClientRect()
    if (rect.bottom <= 0) return
    const progress = Math.min(1, Math.max(0, -rect.top / root.querySelector('.opening').offsetHeight))
    orbit.style.setProperty('--earth-scale', 1 + progress * 0.42)
    orbit.style.setProperty('--travel', progress * 14 + '%')
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update)
  }
  function move(e) {
    if (reduced.matches || e.pointerType === 'touch') return
    const x = e.clientX / innerWidth - 0.5
    orbit.style.setProperty('--orbit-x', x * 25 + 'px')
    screen.style.setProperty('--spin', x * 28 + 'deg')
  }
  root.addEventListener('pointermove', move, options)
  window.addEventListener('scroll', schedule, options)
  window.addEventListener('resize', schedule, options)
  schedule()
  return () => {
    abort.abort()
    cancelAnimationFrame(frame)
  }
}
