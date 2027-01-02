import * as T from 'three'

// Distances and body sizes are compressed independently for a short flyby.
// Earth is the world origin throughout. The camera can leave the model and
// arrive at the full-resolution globe without cutting to a different Earth.
const planets = [
  // orbit, angle, radius, surface colour, atmospheric bands
  [24, 3.64, 2.05, 0xad9987, 0],
  [42, -1.15, 3.35, 0xffd291, 0.27],
  [63, 0.39, 1, 0, 0],
  [84, 2.02, 2.65, 0xea6235, 0],
  [115, 3.27, 11.8, 0xffcaa0, 1],
  [146, 0.95, 8.7, 0xffdc96, 0.53],
  [177, 2.55, 5.86, 0x6de6f3, 0.23],
  [212, -0.45, 5.54, 0x477aff, 0.14],
]
const bodyVertex = `
varying vec2 tex;
varying vec3 normalWorld,eye;
void main(){
  tex=uv;
  normalWorld=mat3(modelMatrix)*normal;
  vec4 world=modelMatrix*vec4(position,1.);
  eye=cameraPosition-world.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
}`
const bodyFragment = `
uniform sampler2D dust;
uniform vec3 tint, source;
uniform float bands;
varying vec2 tex;
varying vec3 normalWorld, eye;
void main(){
  vec3 n=normalize(normalWorld);
  float edge=1.-clamp(dot(n,normalize(eye)),0.,1.);
  float turbulence = texture2D(dust,tex*vec2(2.,1.)).r;
  float m=texture2D(dust,tex*vec2(4.,2.)+turbulence*.08).r;
  if (bands<0.) {
    gl_FragColor=vec4(vec3(1.,.48,.08)+vec3(.65,.63,.55)*(turbulence+m*.66+.23-edge*.63),1.);
    return;
  }
  float v=tex.y + turbulence*.014 + m*.008;
  float line=.54+.29*cos(v*78.)+.17*sin(v*169.+m);
  vec3 surface=mix(tint*(.68+.43*turbulence+.25*m),mix(tint*vec3(.58,.41,.3),vec3(1.,.96,.89),line),bands);
  float light=max(0.,dot(normalize(source),n));
  vec3 color=surface*(.12+1.15*sqrt(light));
  color+=pow(edge,3.)*vec3(.46,.63,.84)*(.25+.75*light);
  gl_FragColor=vec4(color,1.);
}`

export function solarSystem(scene, dust) {
  const system = new T.Group()
  scene.add(system)
  const sphere = new T.SphereGeometry(1, 44, 30)
  function body(radius, color, bands) {
    const material = new T.ShaderMaterial({
      uniforms: {
        tint: { value: new T.Color(color).convertLinearToSRGB() },
        source: { value: new T.Vector3() },
        dust: { value: dust },
        bands: { value: bands },
      },
      vertexShader: bodyVertex,
      fragmentShader: bodyFragment,
    })
    const mesh = new T.Mesh(sphere, material)
    mesh.scale.setScalar(radius)
    system.add(mesh)
    return mesh
  }
  const sun = body(15.5, 0xffbb48, -1)
  const corona = new T.Mesh(
    new T.PlaneGeometry(206, 206),
    new T.ShaderMaterial({
      transparent: true,
      uniforms: { strength: { value: 1 } },
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader: `varying vec2 p;void main(){
      p=uv*2.-1.;
      vec4 mv=modelViewMatrix*vec4(0.,0.,0.,1.);
      mv.xy+=position.xy;
      gl_Position=projectionMatrix*mv;
    }`,
      fragmentShader: `uniform float strength; varying vec2 p; void main(){
      float d=length(p);
      float a=atan(p.y,p.x);
      float f=exp(-max(0.,d-.14)*6.)*(.73+.06*sin(a*29.)+.05*cos(a*47.+d));
      float beam=exp(-abs(p.y)*117.)*exp(-abs(p.x)*3.);
      vec3 col=vec3(1.,.48,.11)*(f+beam*.46)+vec3(1.,.79,.53)*exp(-abs(d-.15)*34.);
      gl_FragColor=vec4(col,strength*(1.-smoothstep(.62,1.,d)));
    }`,
    }),
  )
  system.add(corona)
  const plane = new T.Group()
  system.add(plane)
  const circle = new T.BufferGeometry().setFromPoints(
    Array.from({ length: 256 }, (_, i) => {
      const a = (i * Math.PI) / 128
      return new T.Vector3(Math.cos(a), 0, Math.sin(a))
    }),
  )
  const worlds = planets.map(([distance, , r, color, bands], i) => {
    const path = new T.LineLoop(
      circle,
      new T.LineBasicMaterial({
        color: i === 2 ? 0x7bcfff : 0xc5d1e0,
        transparent: true,
        opacity: i === 2 ? 0.57 : 0.26,
        depthWrite: false,
      }),
    )
    path.scale.setScalar(distance)
    plane.add(path)
    if (i === 2) return null
    const mesh = body(r, color, bands)
    mesh.rotation.z = i === 4 ? -0.17 : 0.1
    if (i === 5) {
      const rings = new T.Mesh(
        new T.RingGeometry(1.25, 2.32, 96),
        new T.ShaderMaterial({
          transparent: true,
          side: T.DoubleSide,
          depthWrite: false,
          vertexShader: `varying vec2 plane;
          void main(){plane=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
          fragmentShader: `varying vec2 plane;
        void main(){
          float r=length(plane);
          float density=.8+.16*sin(r*65.);
          if(r>1.86&&r<1.96)density=.08;
          gl_FragColor=vec4(vec3(1.,.84,.58)*(.83+sin(r*26.)*.12),density);
        }`,
        }),
      )
      rings.rotation.x = 1.23
      mesh.rotation.z = 0.41
      mesh.add(rings)
    }
    return mesh
  })

  const debris = []
  for (let i = 0; i < 1450; i++) {
    const a = Math.random() * Math.PI * 2,
      d = 92 + Math.random() * 11
    debris.push(Math.cos(a) * d, Math.random() * 3 - 1.5, Math.sin(a) * d)
  }
  const rocks = new T.BufferGeometry()
  rocks.setAttribute('position', new T.Float32BufferAttribute(debris, 3))
  plane.add(
    new T.Points(
      rocks,
      new T.PointsMaterial({
        color: 0xddd7c9,
        size: 0.85,
        transparent: true,
        opacity: 0.43,
        depthWrite: false,
      }),
    ),
  )

  const offset = new T.Vector3()
  const move = (point, i, f) => {
    const [r, base] = planets[i]
    const angle = base + (f - 0.56) * Math.pow(63 / r, 1.5) * 0.36
    return point.set(r * Math.cos(angle), 0, r * Math.sin(angle)).applyQuaternion(plane.quaternion)
  }
  return (camera, f, aspect, distance) => {
    system.visible = f >= 0.39 && f < 0.86
    if (!system.visible) return
    const portrait = aspect < 0.96
    const sweep = T.MathUtils.smoothstep(f, 0.395, 0.715)
    const lock = T.MathUtils.smoothstep(f, 0.535, 0.775)
    const approach = T.MathUtils.smoothstep(f, 0.561, 0.86)
    plane.rotation.set(0.53 - 0.17 * sweep, 0, portrait ? 1.13 : 0.14, 'ZXY')
    move(offset, 2, f)
    system.position.copy(offset).negate()
    const exit = 1 - T.MathUtils.smoothstep(f, 0.735, 0.843)
    corona.material.uniforms.strength.value = exit
    sun.rotation.y = f * 0.56
    worlds.forEach((world, i) => {
      if (!world) return
      move(world.position, i, f)
      world.material.uniforms.source.value.copy(world.position).negate()
      world.rotation.y = f * 1.2
      world.scale.setScalar(planets[i][2] * exit)
      world.visible = exit > 0.001
    })
    const wide = portrait ? Math.max(475, 293 / aspect) : Math.max(353, 606 / aspect)
    const away = wide * (1.37 - 0.43 * sweep)
    const range = distance * Math.pow((away - offset.z) / distance, 1 - approach)
    const arc = Math.sin(lock * Math.PI)
    plane.children.forEach((item) => {
      item.material.opacity =
        (item.userData.initial ??= item.material.opacity) * (1 - T.MathUtils.smoothstep(f, 0.68, 0.776))
    })
    camera.position.set(-offset.x * (1 - lock) + arc * 10, -offset.y * (1 - lock) + arc * 3.4, range)
    camera.rotation.z = 0.14 * (1 - sweep) - 0.23 * arc
    camera.updateMatrixWorld()
  }
}
