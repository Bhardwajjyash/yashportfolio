import { sound } from './soundEngine'

export function launch(stage, view, finish) {
  const canvas = stage.querySelector('canvas')
  const screen = stage.querySelector('.display')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const abort = new AbortController(),
    config = { signal: abort.signal }
  let model,
    frame,
    timeout,
    start,
    drag,
    yaw = 0,
    tilt = 0,
    p = 0,
    playing = false,
    skipped = false,
    stopped = false
  let duration = 3460
  try {
    if (sessionStorage.getItem('launch:' + view)) duration = 2250
  } catch {}
  function draw() {
    model?.paint(p, yaw, tilt)
  }
  function show() {
    clearTimeout(timeout)
    cancelAnimationFrame(frame)
    p = 1
    playing = false
    drag = null
    yaw = 0
    tilt = 0
    draw()
    stage.dataset.state = model ? 'ready' : 'flat'
    finish(true)
  }
  function fallback() {
    stopped = true
    model?.dispose()
    model = null
    screen.removeAttribute('style')
    show()
  }
  function tick(now) {
    if (!playing || document.hidden) return
    start ??= now
    const next = Math.min(1, (now - start) / duration)
    if (p < 0.4 && next >= 0.4) sound('hinge')
    if (p < 0.72 && next >= 0.72) sound('enter')
    p = next
    stage.dataset.state = p < 0.4 ? 'flight' : p < 0.7 ? 'opening' : 'boot'
    if (p < 1) {
      draw()
      frame = requestAnimationFrame(tick)
    } else {
      show()
      try {
        sessionStorage.setItem('launch:' + view, 'yes')
      } catch {}
    }
  }
  function replay() {
    if (!model || reduced.matches) return
    finish(false)
    yaw = tilt = p = 0
    playing = true
    start = null
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(tick)
  }
  function skip() {
    skipped = true
    show()
  }
  async function init() {
    if (
      reduced.matches ||
      navigator.connection?.saveData ||
      location.hash === '#case-study' ||
      location.hash === '#sample'
    )
      return fallback()
    timeout = setTimeout(fallback, 6500)
    try {
      const { createStudio } = await import('./laptop')
      if (stopped || abort.signal.aborted) return
      clearTimeout(timeout)
      model = createStudio(canvas, screen)
      model.resize()
      if (skipped) show()
      else replay()
    } catch {
      fallback()
    }
  }
  const observer = new ResizeObserver(() => {
    if (!model) return
    model.resize()
    if (!playing) draw()
  })
  observer.observe(stage)
  canvas.addEventListener('webglcontextlost', fallback, config)
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (!model || playing || matchMedia('(pointer: coarse)').matches) return
      drag = { x: e.clientX, y: e.clientY, yaw, tilt }
      canvas.setPointerCapture(e.pointerId)
    },
    config,
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!drag) return
      yaw = Math.min(0.68, Math.max(-0.68, drag.yaw + (e.clientX - drag.x) * 0.006))
      tilt = Math.min(0.32, Math.max(-0.08, drag.tilt + (e.clientY - drag.y) * 0.004))
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(draw)
    },
    config,
  )
  canvas.addEventListener(
    'lostpointercapture',
    () => {
      drag = null
    },
    config,
  )
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) skip()
    },
    config,
  )
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) cancelAnimationFrame(frame)
      else if (playing) frame = requestAnimationFrame(tick)
    },
    config,
  )
  reduced.addEventListener('change', fallback, config)
  init()
  return {
    skip,
    replay,
    reset: show,
    dispose() {
      abort.abort()
      observer.disconnect()
      cancelAnimationFrame(frame)
      clearTimeout(timeout)
      model?.dispose()
    },
  }
}
