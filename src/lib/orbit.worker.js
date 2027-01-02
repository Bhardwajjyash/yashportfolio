import { createOrbit } from './orbitScene'

let orbit
const fail = () => self.postMessage({ type: 'failed' })

async function init({ canvas, size, maps, state }) {
  canvas.addEventListener('webglcontextlost', fail)
  // ImageBitmap applies the vertical flip at decode time, before GPU upload.
  self.postMessage({ type: 'progress' })
  const textures = await Promise.all(
    maps.map(async ([name, url]) => {
      const res = await fetch(url)
      if (!res.ok) throw new Error('Missing orbit map')
      const bitmap = await createImageBitmap(await res.blob(), {
        imageOrientation: 'flipY',
        premultiplyAlpha: 'none',
      })
      self.postMessage({ type: 'progress' })
      return [name, bitmap]
    }),
  )
  orbit = createOrbit(canvas, Object.fromEntries(textures), size)
  const point = orbit.draw(state)
  self.postMessage({ type: 'ready', point })
}

self.onmessage = ({ data }) => {
  try {
    switch (data.type) {
      case 'init':
        init(data).catch(fail)
        break
      case 'frame':
        self.postMessage({ type: 'frame', point: orbit.draw(data.state) })
        break
      case 'resize':
        orbit.resize(data.size)
        break
      case 'economy':
        orbit.economize()
        break
    }
  } catch {
    fail()
  }
}
