import * as T from 'three'
import { emblem } from './emblem'

// Model units. Both the glass and the CSS projection use the same inner rectangle.
const width = 16,
  depth = 10.35,
  side = 0.25,
  top = 0.24,
  bottom = 0.42
const glassW = width - 2 * side,
  glassH = depth - top - bottom,
  glassY = bottom + glassH / 2
const mix = T.MathUtils.lerp
const ease = (x, a, b) => T.MathUtils.smoothstep(x, a, b)

function slab(w, h, d, r, bevel) {
  const x = w / 2 - bevel,
    y = h / 2 - bevel,
    b = r - bevel,
    s = new T.Shape()
  s.moveTo(-x + b, -y)
  s.lineTo(x - b, -y)
  s.absarc(x - b, -y + b, b, -Math.PI / 2, 0)
  s.lineTo(x, y - b)
  s.absarc(x - b, y - b, b, 0, Math.PI / 2)
  s.lineTo(-x + b, y)
  s.absarc(-x + b, y - b, b, Math.PI / 2, Math.PI)
  s.lineTo(-x, -y + b)
  s.absarc(-x + b, -y + b, b, Math.PI, Math.PI * 1.5)
  const g = new T.ExtrudeGeometry(s, {
    depth: d - 2 * bevel,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
    curveSegments: 7,
    bevelEnabled: bevel > 0,
  })
  g.translate(0, 0, bevel - d / 2)
  return g
}

// Studio strips are sampled analytically from the normal. This avoids a large
// environment map and keeps fine brushed texture stable on an unlit canvas.
function aluminium() {
  return new T.ShaderMaterial({
    uniforms: { glint: { value: 0 } },
    vertexShader: `
    varying vec3 pos, n, local;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      pos=p.xyz; local=position;
      n=normalize(normalMatrix*normal);
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader: `
    varying vec3 pos,n,local;
    uniform float glint;
    float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
    void main(){
      vec3 N=normalize(n);
      vec3 R=reflect(normalize(pos),N);
      float x=local.x/16., y=local.y/10.35;
      float broad=smoothstep(-.54,.38,-x+.34*y);
      float sheen=exp(-pow(abs((x+.42*y+.17-glint)*3.4),2.));
      float cap=smoothstep(.25,.95,N.y);
      float edge=max(0.,dot(N,normalize(vec3(-.4,.65,.6))));
      float l=.105+.15*edge+.24*max(0.,R.y)+.08*broad;
      l+=.38*pow(abs(dot(R,normalize(vec3(-.6,.34,.8)))),12.);
      l+=.26*pow(abs(dot(R,normalize(vec3(.68,.2,.35)))),22.);
      l=mix(l,.36+.34*broad+.21*sheen+.075*y,cap);
      l+=.042*(noise(gl_FragCoord.xy)-.5)+.014*(noise(floor(local.xy*vec2(100.,500.)))-.5);
      vec3 metal=vec3(l*.91,l*.96,l*1.03);
      float rim=smoothstep(.07,.51,x);
      metal+=vec3(.01,.32,.55)*rim*(.25+.7*max(0.,N.x))*(1.-cap*.79);
      gl_FragColor=vec4(metal,1.);
    }`,
  })
}
function texture(w, h, paint) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d'))
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
}
function keyboard() {
  return texture(1600, 1035, (c) => {
    const rect = (x, y, w, h, r, color) => {
      c.fillStyle = color
      c.beginPath()
      c.roundRect(x, y, w, h, r)
      c.fill()
    }
    rect(122, 78, 1356, 533, 28, '#dadada')
    rect(124, 76, 1352, 532, 26, '#08090a')
    const rows = [
      'esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ◉',
      '` 1 2 3 4 5 6 7 8 9 0 - = delete',
      'tab Q W E R T Y U I O P [ ] \\',
      'caps A S D F G H J K L ; ’ return',
      'shift Z X C V B N M , . / shift',
      'fn ctrl opt cmd _ cmd opt ◀ ▲ ▶',
    ]
    rows.forEach((str, i) => {
      const keys = str.split(' '),
        weights = keys.map((k) =>
          k === '_' ? 5.7 : k === 'shift' ? 2.25 : k.length > 2 && i !== 0 ? 1.65 : 1,
        )
      const unit = 1336 / weights.reduce((a, b) => a + b)
      let x = 132
      keys.forEach((key, j) => {
        const w = unit * weights[j],
          y = i === 0 ? 86 : 151 + (i - 1) * 90,
          h = i === 0 ? 56 : 82
        rect(x + 3, y, w - 6, h, 11, '#49494c')
        rect(x + 4, y + 2, w - 8, h - 4, 10, '#1a1a1d')
        c.fillStyle = '#dedede'
        c.font = key.length > 1 ? '17px Arial' : '25px Arial'
        c.textAlign = 'center'
        c.fillText(key === '_' ? '' : key, x + w / 2, y + h / 2 + 7)
        x += w
      })
    })
    for (let x of [40, 1500])
      for (let i = 0; i < 9; i++)
        for (let j = 0; j < 81; j++) rect(x + i * 7, 94 + j * 6.2, 3.5, 3.5, 1, '#414144')
    rect(494, 652, 612, 353, 24, '#cbcbca')
    rect(494, 650, 612, 353, 24, '#434346')
    rect(497, 653, 606, 348, 22, '#939398')
  })
}
function model() {
  const body = new T.Group(),
    lid = new T.Group()
  const metal = aluminium(),
    dark = new T.MeshBasicMaterial({ color: 0x09090b })
  function add(parent, g, m, x, y, z, rx = 0, ry = 0) {
    const mesh = new T.Mesh(g, m)
    mesh.position.set(x, y, z)
    mesh.rotation.set(rx, ry, 0)
    parent.add(mesh)
    return mesh
  }
  const half = depth / 2
  add(body, slab(width, depth, 0.46, 0.55, 0.15), metal, 0, -0.23, half, -Math.PI / 2)
  add(body, new T.PlaneGeometry(width, depth), keyboard(), 0, 0.006, half, -Math.PI / 2)
  add(body, slab(12.8, 0.24, 0.25, 0.1, 0.015), dark, 0, 0.015, 0.15)
  add(body, slab(2.94, 0.116, 0.05, 0.054, 0.01), dark, 0, -0.073, depth + 0.002)
  for (const dir of [-1, 1]) {
    const ports =
      dir > 0
        ? [
            [1.37, 0.78],
            [2.52, 0.42],
            [3.61, 1.25],
          ]
        : [
            [1.4, 0.72],
            [2.48, 0.44],
            [3.12, 0.44],
            [4.06, 0.2],
          ]
    for (const [at, w] of ports)
      add(body, slab(w, 0.156, 0.02, 0.075, 0.005), dark, dir * 8, -0.212, at, 0, Math.PI / 2)
  }
  body.add(lid)
  lid.position.y = 0.065
  add(lid, slab(width, depth, 0.178, 0.54, 0.072), metal, 0, half, -0.103)
  add(lid, slab(width - 0.085, depth - 0.085, 0.055, 0.506, 0.016), dark, 0, half, -0.015)
  const logo = texture(512, 540, (c) => {
    c.translate(64, 14)
    c.fillStyle = '#101013'
    c.fill(new Path2D(emblem))
  })
  add(lid, new T.PlaneGeometry(2.2, 2.32), logo, 0, half, -0.198, Math.PI)
  const panel = new T.MeshBasicMaterial({ color: 0x101012 })
  add(lid, slab(glassW, glassH, 0.01, 0.265, 0), panel, 0, glassY, 0.019)
  const shadow = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v;void main(){
    vec2 p=abs((v-.5)*vec2(30.,22.))-vec2(7.37,4.6);
    float d=max(length(max(p,0.))-.35,0.);
    gl_FragColor=vec4(0.,0.,0.,.62*exp(-d*2.6)+.35*exp(-d*.55));}`,
  })
  add(body, new T.PlaneGeometry(30, 22), shadow, 0, -0.475, half, -Math.PI / 2)
  return { body, lid, panel, metal }
}

export function createStudio(canvas, screen) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
  if (!gl) throw new Error('WebGL2 unavailable')
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true })
  const camera = new T.PerspectiveCamera(24, 1, 0.1, 300)
  const scene = new T.Scene(),
    { body, lid, panel, metal } = model()
  scene.add(body)
  let w,
    h,
    focal,
    ratio,
    slowFrames = 0
  const small = (navigator.hardwareConcurrency || 8) <= 4
  const center = new T.Vector3(),
    css = new T.Matrix4(),
    perspective = new T.Matrix4()
  function resize() {
    screen.style.setProperty('--glass-width', glassW * 100 + 'px')
    screen.style.setProperty('--glass-height', glassH * 100 + 'px')
    w = canvas.clientWidth
    h = canvas.clientHeight
    focal = Math.max(w * 2.85, h * 2.5)
    ratio = Math.min(devicePixelRatio, small ? 1.2 : 2, Math.sqrt(4600000 / (w * h)))
    camera.fov = (2 * Math.atan(h / 2 / focal) * 180) / Math.PI
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    // CSS y points down. Apply perspective about the centre of the viewport.
    perspective.identity()
    perspective.elements[11] = -1 / focal
  }
  function paint(p, yawOffset = 0, tiltOffset = 0) {
    const t = performance.now()
    // A full turn on approach. The lid remains shut until the base settles.
    const approach = ease(p, 0, 0.46)
    const opening = ease(p, 0.405, 0.715)
    const settle = ease(p, 0.28, 0.71)
    const tilt = mix(0.61, 0.14, settle) + tiltOffset
    const yaw = (1 - approach) * Math.PI * 2 + 0.31 * (1 - settle) + yawOffset
    lid.rotation.x = Math.PI / 2 - opening * (Math.PI / 2 + 0.14)
    body.rotation.set(tilt, yaw, -0.31 * (1 - approach), 'XYZ')
    // Track the centre of the base during flight, then the moving display.
    center.set(0, glassY, 0.025).applyQuaternion(lid.quaternion).add(lid.position)
    center.lerp(new T.Vector3(0, 0, depth / 2), 1 - opening).applyQuaternion(body.quaternion)
    const size = Math.min(w * 0.764, h * 1.046)
    const scale = (size / width) * mix(0.052, 1, approach)
    body.position.copy(center).multiplyScalar(-1)
    body.position.y += (size * 0.105 * opening) / scale
    camera.position.z = focal / scale
    camera.far = Math.max(250, camera.position.z + 80)
    camera.updateProjectionMatrix()
    metal.uniforms.glint.value = 0.5 * (approach - 0.5) + yawOffset * 0.23
    panel.color.set(0x030508)
    renderer.render(scene, camera)
    // One CSS pixel is .01 model units. This gives an exact 1550 x 969
    // inner viewport. It stays attached to the lid even during inspection.
    css
      .copy(perspective)
      .scale(new T.Vector3(scale, -scale, scale))
      .multiply(lid.matrixWorld)
      .multiply(new T.Matrix4().makeTranslation(0, glassY, 0.025))
      .scale(new T.Vector3(0.01, -0.01, 0.01))
    screen.style.transform = 'matrix3d(' + css.elements.join(',') + ')'
    screen.style.opacity = ease(p, 0.6, 0.7)
    screen.style.setProperty('--boot', 1 - ease(p, 0.865, 1))
    if (p > 0 && performance.now() - t > 29 && ++slowFrames === 5 && ratio > 1) {
      ratio = 1
      renderer.setPixelRatio(1)
    }
  }
  function dispose() {
    const materials = new Set()
    scene.traverse((obj) => {
      if (obj.isMesh) {
        obj.geometry.dispose()
        materials.add(obj.material)
      }
    })
    for (const m of materials) {
      m.map?.dispose()
      m.dispose()
    }
    renderer.dispose()
  }
  return { resize, paint, dispose }
}
