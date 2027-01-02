import { galaxies } from './galaxies'
import { solarSystem } from './solarSystem'
import * as T from 'three'
import { normal, hisar } from './solar'
import { makeSky } from './sky'
import { surfaceVertex, surfaceFragment, rimFragment } from './surface'
import { station } from './station'

const rad = Math.PI / 180
const smooth = T.MathUtils.smoothstep
const mix = T.MathUtils.lerp

function orbit(scene, object, radius, bank, slope, tint) {
  const plane = new T.Group()
  plane.rotation.set(slope, 0, bank, 'ZXY')
  const points = Array.from({ length: 256 }, (_, i) => {
    const a = (i * Math.PI) / 128
    return new T.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius)
  })
  const line = new T.LineLoop(
    new T.BufferGeometry().setFromPoints(points),
    new T.LineBasicMaterial({ color: tint, transparent: true, depthWrite: false }),
  )
  plane.add(line, object)
  scene.add(plane)
  return (angle, visibility, portrait) => {
    plane.rotation.z = portrait ? bank * 2.5 : bank
    object.position.set(radius * Math.cos(angle), 0, radius * Math.sin(angle))
    line.material.opacity = visibility * 0.23
    object.visible = visibility > 0.001
    plane.visible = object.visible
  }
}

export function createOrbit(canvas, images, viewport) {
  const small = viewport.width < 820
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: !small,
    powerPreference: 'high-performance',
  })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(39, 1, 0.02, 2200)
  const textures = Object.fromEntries(
    Object.entries(images).map(([key, img]) => {
      const texture = new T.Texture(img)
      texture.wrapS = T.RepeatWrapping
      if (key === 'dust') texture.wrapT = T.RepeatWrapping
      if (key === 'moon') texture.colorSpace = T.SRGBColorSpace
      texture.needsUpdate = true
      return [key, texture]
    }),
  )
  const sky = makeSky(scene, textures.dust, small)
  const galaxy = galaxies(scene, textures.dust, small)
  const system = solarSystem(scene, textures.dust)
  const uniforms = {
    day: { value: textures.day },
    night: { value: textures.night },
    clouds: { value: textures.clouds },
    sun: { value: new T.Vector3() },
    time: { value: 0 },
  }
  const geometry = new T.SphereGeometry(1, small ? 96 : 160, small ? 64 : 108)
  const earth = new T.Mesh(
    geometry,
    new T.ShaderMaterial({ uniforms, vertexShader: surfaceVertex, fragmentShader: surfaceFragment }),
  )
  const air = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      uniforms,
      vertexShader: surfaceVertex,
      fragmentShader: rimFragment,
      transparent: true,
      side: T.BackSide,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  air.scale.setScalar(1.13)
  earth.add(air)
  scene.add(earth)

  const moon = new T.Mesh(
    new T.SphereGeometry(0.149, 48, 32),
    new T.MeshStandardMaterial({ map: textures.moon, roughness: 1 }),
  )
  const iss = station()
  const lunar = orbit(scene, moon, 1.68, 0.32, 0.34, 0x94b5d9)
  const low = orbit(scene, iss, 1.31, -0.39, -0.31, 0x7bb9e2)
  const sun = new T.DirectionalLight(0xf7f7ff, 3.3)
  sun.position.set(-4, 3, 1)
  scene.add(sun, new T.HemisphereLight(0xdef4ff, 0x4f659a, 1.18))

  let width, height, aspect, portrait
  const target = new T.Vector3(...normal(hisar.latitude, hisar.longitude))
  const mark = new T.Vector3()
  let pixelBudget = small ? 850000 : 2300000
  function resize(size = viewport) {
    viewport = size
    width = viewport.width
    height = viewport.height
    aspect = width / height
    portrait = aspect < 0.96
    const ratio = Math.min(viewport.dpr, small ? 1.65 : 1.4, Math.sqrt(pixelBudget / width / height))
    renderer.setSize(Math.round(width * ratio), Math.round(height * ratio), false)
  }
  resize()
  return {
    resize,
    economize() {
      pixelBudget = small ? 340000 : 860000
      resize()
    },
    draw({ flight, scroll, time, x, y, light }) {
      const focus = smooth(scroll, 0.015, 0.87)
      const reveal = smooth(flight, 0.54, 0.86)
      const dive = smooth(flight, 0.12, 0.45)
      const travel = 0.71 * dive + 0.29 * reveal
      const rush =
        smooth(flight, 0.146, 0.34) * (1 - smooth(flight, 0.36, 0.48)) +
        0.27 * smooth(flight, 0.55, 0.685) * (1 - smooth(flight, 0.685, 0.805))
      sky(travel, 0.56 * (1 - dive), rush, time, aspect, x, y, flight)
      const offsetX = (portrait ? 0 : 0.175) * focus
      const offsetY = portrait ? -0.16 * focus : 0
      camera.setViewOffset(width, height, -offsetX * width, -offsetY * height, width, height)
      const radius = Math.min(portrait ? 0.292 : 0.312, aspect * (portrait ? 0.345 : 0.28))
      const distance = Math.hypot(1, 0.5 / (Math.tan(camera.fov * rad * 0.5) * radius))
      camera.position.set(
        0,
        0,
        1 + (distance - 1) * Math.pow((portrait ? 0.48 : 0.38) / (distance - 1), focus),
      )
      camera.rotation.set(0, 0, 0)
      camera.updateMatrixWorld()
      galaxy(camera, flight, aspect, canvas.height)
      system(camera, flight, aspect, distance)
      const float = 1 - focus
      const lon = mix(
        63 + Math.sin(time * 0.067) * 10 + x * 4 - (1 - reveal) * 86,
        hisar.longitude,
        focus,
      )
      const lat = mix(4 + y * 3 - (1 - reveal) * 20, hisar.latitude, focus)
      earth.rotation.set(lat * rad, -(90 + lon) * rad, (-0.16 + x * 0.034) * float, 'ZXY')
      earth.visible = flight >= 0.39
      earth.scale.setScalar(1 + 2.55 * (1 - smooth(flight, 0.56, 0.755)))
      uniforms.sun.value.fromArray(light)
      uniforms.time.value = time
      const show = smooth(flight, 0.752, 0.87) * (1 - smooth(focus, 0, 0.55))
      moon.scale.setScalar(show)
      moon.rotation.y = time * 0.049
      lunar(-0.42 + time * 0.069 + focus * 1.3, show, portrait)
      iss.scale.setScalar((portrait ? 0.017 : 0.014) * show)
      iss.rotation.z = 0.5 + time * 0.065
      low(Math.PI + 0.25 - time * 0.145 - focus * 2.1, show, portrait)
      renderer.render(scene, camera)
      if (scroll <= 0.12) return null
      mark.copy(target).applyQuaternion(earth.quaternion).project(camera)
      return [(mark.x + 1) * width * 0.5, (1 - mark.y) * height * 0.5]
    },
    dispose() {
      scene.traverse((obj) => {
        obj.geometry?.dispose()
        obj.material?.dispose()
        if (obj.isInstancedMesh) obj.dispose()
      })
      Object.values(textures).forEach((t) => {
        t.image.close?.()
        t.dispose()
      })
      renderer.dispose()
    },
  }
}
