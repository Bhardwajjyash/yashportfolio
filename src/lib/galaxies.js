import * as T from 'three'

// The stellar disc and its scattered stars use the same logarithmic spiral.
// Camera movement through the disc gives each depth layer a different speed.
const discFragment = `
uniform sampler2D dust;
uniform float fade;
uniform vec3 tint;
varying vec2 p;
void main() {
  float r=length(p);
  if (r>1.) discard;
  float a=atan(p.y,p.x)-2.8*log(r+.12);
  float clouds=texture2D(dust,p*.81+.34).r;
  float grit=texture2D(dust,p*2.74+.17).r;
  float arms=pow(.5+.5*cos(4.*a+clouds*4.-1.6),3.);
  float lane=pow(.5+.5*cos(4.*a+clouds*4.-.55),2.);
  float stars=(.42+arms)*smoothstep(.12,.84,clouds+.26*grit);
  float intensity=(1.-smoothstep(.25,1.,r))*(.2+stars*1.9);
  vec3 ice=tint*intensity*(1.-lane*.52);
  vec3 gold=vec3(1.,.62,.31);
  vec3 col=ice*.69+gold*exp(-r*6.)*(1.67-lane*.57);
  col+=vec3(1.,.9,.75)*2.1*exp(-r*22.);
  gl_FragColor=vec4(col,fade);
}`

const pointVertex = `
attribute float size;
attribute vec3 color;
uniform float pixel;
varying vec3 light;
void main(){
  vec4 point=modelViewMatrix*vec4(position,1.);
  float d=max(.01,-point.z);
  gl_Position=projectionMatrix*point;
  float s=size*pixel/d;
  gl_PointSize=clamp(s,1.,8.);
  light=color*min(s,1.)*smoothstep(.01,.18,d)*(.58+.42*smoothstep(.7,2.8,d));
}`

const pointFragment = `
uniform float fade;
varying vec3 light;
void main(){
  vec2 v=gl_PointCoord*2.-1.;
  float f=max(0.,1.-dot(v,v));
  gl_FragColor=vec4(light,fade*f*f);
}`

export function galaxies(scene, dust, small) {
  const field = new T.Group()
  scene.add(field)
  const fade = { value: 1 },
    pixel = { value: 4 }
  const base = { depthWrite: false, transparent: true, blending: T.AdditiveBlending }
  const geometry = new T.PlaneGeometry(2, 2)
  function spiral(x, y, z, r, tilt, angle, color) {
    const body = new T.Mesh(
      geometry,
      new T.ShaderMaterial({
        ...base,
        side: T.DoubleSide,
        uniforms: { dust: { value: dust }, fade, tint: { value: new T.Color(color) } },
        vertexShader: `varying vec2 p;
      void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: discFragment,
      }),
    )
    body.rotation.set(tilt, 0, angle, 'ZXY')
    body.position.set(x, y, z)
    body.scale.setScalar(r)
    body.renderOrder = 1
    field.add(body)
    return body
  }
  const disc = spiral(0, 0, 0, 1, 1.02, 0.31, 0x80baff)
  const others = [
    spiral(-1.6, 0.68, -0.3, 0.34, 0.92, -0.42, 0xf4b89d),
    spiral(1.58, -0.65, -0.65, 0.42, 1.14, 0.61, 0x9bbfff),
    spiral(0.28, 1.36, -1.34, 0.21, 0.9, -0.68, 0xbfacff),
    spiral(-0.73, -1.31, -0.97, 0.19, 0.49, 0.36, 0xf5c99d),
    spiral(2, 0.78, -0.14, 0.16, 0.72, 0.11, 0xe3bcff),
  ]
  const coords = [],
    sizes = [],
    colors = []
  let seed = 707
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < (small ? 16000 : 36000); i++) {
    const r = random() ** 0.76
    const arm = (i % 4) * Math.PI * 0.5 + 2.8 * Math.log(0.12 + r)
    const a = arm + (random() + random() + random() - 1.5) * 0.43
    const width = 0.018 + 0.11 * (1 - r) ** 5
    coords.push(r * Math.cos(a), r * Math.sin(a), width * (random() + random() + random() - 1.5))
    const bright = random() ** 5
    sizes.push(0.47 + bright * 1.38)
    const warm = r < 0.28 || random() < 0.18
    const m = (0.24 + 0.65 * bright) * (1 - r ** 3)
    colors.push(m * (warm ? 1 : 0.54), m * (warm ? 0.73 : 0.79), m * (warm ? 0.42 : 1))
  }
  const swarm = new T.BufferGeometry()
  swarm.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  swarm.setAttribute('size', new T.Float32BufferAttribute(sizes, 1))
  swarm.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const points = new T.Points(
    swarm,
    new T.ShaderMaterial({
      ...base,
      uniforms: { pixel, fade },
      vertexShader: pointVertex,
      fragmentShader: pointFragment,
    }),
  )
  points.renderOrder = 2
  disc.add(points)
  return (camera, flight, aspect, height) => {
    field.visible = flight < 0.39
    if (!field.visible) return
    const p = T.MathUtils.clamp(flight / 0.39, 0, 1)
    const advance = p ** 3.7
    const portrait = aspect < 0.96
    const start = portrait ? 2.34 / aspect : 4.48
    const d = start * (1 - 0.16 * p - 0.845 * advance)
    camera.position.set(0.26 * advance, -0.05 * advance, d)
    camera.rotation.set(0, 0, -0.19 + 0.44 * p - 0.77 * advance)
    camera.updateMatrixWorld()
    disc.rotation.z = (portrait ? 0.68 : 0.31) + p * 0.25
    disc.rotation.x = (portrait ? 0.83 : 1.02) * (1 - 0.49 * p * p)
    if (portrait) {
      others[0].position.set(-0.63, 1.55, -0.38)
      others[1].position.set(0.74, -1.53, -0.7)
    } else {
      others[0].position.set(-1.6, 0.68, -0.3)
      others[1].position.set(1.58, -0.65, -0.65)
    }
    pixel.value = Math.min(8, Math.max(3.6, height / 210))
    fade.value = 1 - T.MathUtils.smoothstep(p, 0.81, 1)
  }
}
