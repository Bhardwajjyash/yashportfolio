import { startRenderer } from './orbitClient'
import { sunlight } from './solar'
import { flightAudio } from './soundEngine'

const duration = 8250
const smooth = (t, lo, hi) => {
  const u = Math.max(0, Math.min(1, (t - lo) / (hi - lo)))
  return u * u * (3 - 2 * u)
}

const format = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
})

export function mountStudio(root) {
  const get = (s) => root.querySelector(s)
  const stage = get('.stage'),
    canvas = get('canvas'),
    pin = get('.marker')
  const replay = get('.replay'),
    skip = get('.skip-intro'),
    origin = get('.origin'),
    deck = get('.deck')
  const percentage = get('.loading span')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const rendering = new AbortController()
  const abort = new AbortController(),
    options = { signal: abort.signal }
  const state = { flight: 0, scroll: 0, time: 0, x: 0, y: 0 }
  let lastScroll,
    model,
    frame,
    timer,
    start,
    last,
    visible = true,
    skipped = false,
    failed = false
  let px = 0,
    py = 0,
    slow = 0,
    economy = false,
    target = 0
  function clock() {
    const now = Date.now()
    const { sun, elevation } = sunlight(now)
    state.light = sun
    const sky = elevation > 0 ? 'Daylight' : elevation > -6 ? 'Twilight' : 'Night'
    root.querySelectorAll('.clock').forEach((el) => {
      el.textContent = format.format(now) + ' IST · ' + sky
    })
  }
  clock()
  const minute = setInterval(clock, 30000)
  function phase(value) {
    root.dataset.phase = value
    skip.hidden = value === 'ready'
    deck.inert = value !== 'ready' || state.scroll > 0.23
  }
  function position() {
    const t = state.scroll
    const appear = smooth(state.flight, 0.824, 0.906)
    stage.style.setProperty('--arrival', smooth(state.flight, 0.825, 1))
    stage.style.setProperty('--role', smooth(state.flight, 0.95, 1))
    root.classList.toggle('landing', state.flight >= 0.824)
    stage.style.setProperty('--name', appear * (1 - smooth(t, 0.015, 0.26)))
    stage.style.setProperty('--pull', smooth(t, 0, 0.32))
    stage.style.setProperty('--place', smooth(t, 0.36, 0.7))
    stage.style.setProperty('--zoom', smooth(t, 0.015, 0.87))
    stage.style.setProperty('--pin', smooth(state.flight, 0.9, 1) * smooth(t, 0.12, 0.48))
    const hideOrigin = !reduce.matches && t < 0.48
    const hideDeck = t > 0.23 || state.flight < 1
    if (origin.inert !== hideOrigin) origin.inert = hideOrigin
    if (deck.inert !== hideDeck) deck.inert = hideDeck
  }
  function finish() {
    skipped = true
    state.flight = 1
    state.scroll = target
    flightAudio(null)
    phase('ready')
    position()
  }
  function fallback() {
    if (failed) return
    failed = true
    rendering.abort()
    clearTimeout(timer)
    model?.dispose()
    model = null
    root.classList.remove('rendering')
    finish()
    replay.hidden = true
    if (reduce.matches) {
      state.scroll = 0
      position()
    }
  }
  function begin() {
    if (!model) return
    if (scrollY > 1) window.scrollTo(0, 0)
    skipped = false
    state.flight = state.time = 0
    start = last = null
    phase('flight')
    position()
    wake()
  }
  function tick(now) {
    frame = null
    if (!visible || document.hidden || abort.signal.aborted) return
    const dt = last == null ? 0 : (now - last) / 1000
    if (model && state.flight === 1 && Math.abs(target - state.scroll) < 0.001 && dt > 0 && dt < 0.03) {
      wake()
      return
    }
    if (dt > 0.057 && dt < 0.4 && model && !economy && ++slow > 9) {
      model.economize()
      economy = true
    }
    last = now
    if (state.flight < 1 && model) {
      start ??= now
      state.flight = Math.min(1, (now - start) / duration)
      flightAudio(state.flight)
      if (state.flight === 1) finish()
    }
    state.time += Math.min(0.12, dt)
    const move = 1 - Math.exp(-15 * Math.max(0.008, dt))
    state.x += (px - state.x) * move * 0.42
    state.y += (py - state.y) * move * 0.42
    state.scroll += (target - state.scroll) * move
    if (Math.abs(target - state.scroll) < 0.0006) state.scroll = target
    // Until the title enters, only the worker needs a new frame.
    const entering = state.flight >= 0.824 && state.flight < 1
    if (entering || state.scroll !== target || state.scroll !== lastScroll) position()
    lastScroll = state.scroll
    if (model) {
      try {
        model.draw(state)
      } catch {
        fallback()
      }
    }
    if (model || state.scroll !== target) wake()
  }
  function wake() {
    if (!frame && visible && !document.hidden && !abort.signal.aborted)
      frame = requestAnimationFrame(tick)
  }
  function scroll() {
    target = Math.max(
      0,
      Math.min(
        1,
        -root.getBoundingClientRect().top / Math.max(1, root.offsetHeight - stage.offsetHeight),
      ),
    )
    if (reduce.matches) return
    if (target > 0.002 && !skipped) finish()
    if (target === 1 || !visible) state.scroll = target
    if (!reduce.matches) wake()
  }
  function resize() {
    model?.resize()
    scroll()
  }
  function view() {
    if (!visible || document.hidden) {
      cancelAnimationFrame(frame)
      frame = null
      last = null
      flightAudio(null)
    } else {
      if (start != null && state.flight < 1) start = performance.now() - duration * state.flight
      wake()
    }
  }
  const watch = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting
    view()
  })
  watch.observe(root)
  window.addEventListener('scroll', scroll, { ...options, passive: true })
  window.addEventListener('resize', resize, options)
  document.addEventListener('visibilitychange', view, options)
  window.addEventListener(
    'pointermove',
    (e) => {
      if (!visible || e.pointerType === 'touch') return
      px = e.clientX / innerWidth - 0.5
      py = e.clientY / innerHeight - 0.5
    },
    options,
  )
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && !skipped) finish()
    },
    options,
  )
  canvas.addEventListener('webglcontextlost', fallback, options)
  skip.addEventListener('click', finish, options)
  replay.addEventListener('click', begin, options)
  reduce.addEventListener(
    'change',
    () => {
      if (reduce.matches) fallback()
      scroll()
    },
    options,
  )
  async function mount() {
    if (reduce.matches || navigator.connection?.saveData) return fallback()
    phase('loading')
    if (
      location.hash ||
      scrollY > 0 ||
      performance.getEntriesByType('navigation')[0]?.type === 'back_forward'
    )
      finish()
    scroll()
    timer = setTimeout(fallback, 8500)
    let complete = 0
    function progress() {
      if (rendering.signal.aborted) return
      const n = Math.round((++complete / 6) * 100)
      percentage.textContent = n + '%'
      root.style.setProperty('--loaded', n)
    }
    try {
      if (!window.WebGL2RenderingContext) return fallback()
      await Promise.resolve()
      if (rendering.signal.aborted) return
      startRenderer(canvas, pin, state, {
        progress,
        fail: fallback,
        signal: rendering.signal,
        ready(scene) {
          if (rendering.signal.aborted) return
          clearTimeout(timer)
          model = scene
          root.classList.add('rendering')
          if (!skipped) begin()
          else wake()
        },
      })
    } catch {
      fallback()
    }
  }
  mount()
  return () => {
    rendering.abort()
    abort.abort()
    watch.disconnect()
    clearTimeout(timer)
    clearInterval(minute)
    cancelAnimationFrame(frame)
    model?.dispose()
    flightAudio(null)
  }
}
