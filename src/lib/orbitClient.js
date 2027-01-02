const sizeOf = (canvas) => ({
  width: canvas.clientWidth || 1,
  height: canvas.clientHeight || 1,
  dpr: devicePixelRatio,
})

export function startRenderer(canvas, pin, state, { progress, ready, fail, signal }) {
  const size = sizeOf(canvas)
  const maps = ['day', 'night', 'clouds', 'dust', 'moon'].map((name) => {
    const lite = size.width < 820 && ['day', 'night', 'dust'].includes(name)
    return [name, '/orbit/' + name + (lite ? '-small' : '') + '.webp']
  })
  const mark = (point) => {
    if (!point) return
    const [x, y] = point
    pin.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
  }
  if (
    canvas.transferControlToOffscreen &&
    window.Worker &&
    window.createImageBitmap &&
    window.OffscreenCanvas?.prototype.getContext
  ) {
    // Transfer only after the effect survives its first microtask. This also
    // avoids transferring the same canvas twice during React's dev checks.
    const worker = new Worker(new URL('./orbit.worker.js', import.meta.url))
    const dispose = () => worker.terminate()
    signal.addEventListener('abort', dispose, { once: true })
    let busy = false,
      sent = 0,
      stalls = 0
    const proxy = {
      draw(next) {
        if (busy) return
        busy = true
        sent = performance.now()
        worker.postMessage({ type: 'frame', state: next })
      },
      resize() {
        worker.postMessage({ type: 'resize', size: sizeOf(canvas) })
      },
      economize() {
        worker.postMessage({ type: 'economy' })
      },
      dispose,
    }
    worker.onerror = fail
    worker.onmessage = ({ data }) => {
      if (signal.aborted) return
      if (data.type === 'failed') return fail()
      if (data.type === 'progress') return progress()
      mark(data.point)
      if (data.type === 'ready') {
        proxy.resize()
        ready(proxy)
      } else {
        busy = false
        if (performance.now() - sent > 64 && ++stalls === 8) proxy.economize()
      }
    }
    try {
      const surface = canvas.transferControlToOffscreen()
      worker.postMessage({ type: 'init', canvas: surface, size, maps, state }, [surface])
    } catch {
      dispose()
      fail()
    }
    return
  }

  // Browsers without offscreen rendering use the same scene on the page.
  async function local() {
    const [module, ...images] = await Promise.all([
      import('./orbitScene').then((m) => {
        progress()
        return m
      }),
      ...maps.map(async ([key, url]) => {
        const image = new Image()
        image.src = url
        await image.decode()
        progress()
        return [key, image]
      }),
    ])
    if (signal.aborted) return
    const scene = module.createOrbit(canvas, Object.fromEntries(images), sizeOf(canvas))
    const model = {
      draw(next) {
        mark(scene.draw(next))
      },
      resize() {
        scene.resize(sizeOf(canvas))
      },
      economize: scene.economize,
      dispose: scene.dispose,
    }
    model.draw(state)
    ready(model)
  }
  local().catch(fail)
}
