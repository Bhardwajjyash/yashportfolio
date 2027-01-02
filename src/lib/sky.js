import * as T from 'three'

// The backdrop stays at infinity. Three sheets of turbulence travel at different
// depths through the lens, clearing the frame just before orbital insertion.
const flat = `
varying vec2 screen;
void main() {
  screen = position.xy;
  gl_Position = vec4(screen, .9999, 1.);
}`

const clouds = `
uniform sampler2D dust;
uniform float travel, roll, time, aspect, rush;
varying vec2 screen;
mat2 turn(float a) {return mat2(cos(a), sin(a), -sin(a), cos(a));}
void main(){
  vec2 uv = turn(roll) * (screen * vec2(aspect,1.));
  float r = length(uv);
  float depth = 1. - travel;
  vec2 wind = vec2(.001*time,0.);
  float a = texture2D(dust,uv*(.145*depth+.029)+.57+wind).r;
  float b = texture2D(dust,turn(.63)*uv*(.31*depth+.014)+.27-wind).r;
  float c = texture2D(dust,uv*(.63*depth+.008)+.05*a+.82+wind).r;
  float whorl = smoothstep(.24,.96,a*.43 + b*.38 + c*.37);
  float bands = pow(1.-min(1.,abs(uv.y-.23*uv.x+.4*b-.24)*.94),3.);
  float veil = (.11+bands)*whorl;
  vec3 cool = vec3(.17,.47,.81);
  vec3 warm = vec3(1.,.64,.38);
  vec3 tint = mix(cool,warm,smoothstep(.16,.86,b-.22*uv.x));
  vec3 color = tint*veil*(.24+.62*depth);
  float hole = smoothstep(.015,.69,r);
  float smoke = (whorl*.92 + .22*pow(c,3.))*(.07+hole);
  color += (tint+.25) * smoke * rush*1.04;
  color += (vec3(.3,.64,1.)*rush+.58*depth*warm)*exp(-r*5.2);
  // Faster pockets of ice and mist briefly pass between the stars and the lens.
    float z = fract(travel*2.2 + .15);
    vec2 swirl = turn(-.66)*uv*(.41*(1.-z)+.006)+.82 - wind*2.;
    float fog = smoothstep(.37,.88,texture2D(dust,swirl + .073*b).r);
    float layer = smoothstep(.0,.17,z)*(1.-smoothstep(.78,1.,z));
    color += vec3(.8,.91,1.) * layer * rush * fog * (.04 + hole*.68);
    color *= 1.-smoothstep(1.,2.4,r)*.84;
  gl_FragColor = vec4(color,1.);
}`

const streaks = `
attribute float tail;
attribute float magnitude;
uniform float travel, roll, aspect, rush, time;
uniform vec2 pan;
varying vec3 light;
void main(){
  float z=fract(position.z - travel*2.73 - time*.0009);
  float angle=roll*(.74+.14*z);
  vec2 coord=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*position.xy;
  float speed=rush*(.095+magnitude*.095);
  coord /= (.14+z+tail*(.0017+speed));
  coord.x /= aspect;
  coord+=pan*(1.-z)*.025;
  coord.y += .0019*tail;
  gl_Position=vec4(coord,.999,1.);
  float fade=smoothstep(.0,.19,z)*(1.-smoothstep(.8,1.,z));
  vec3 tint=mix(vec3(.52,.77,1.),vec3(1.,.83,.69),step(.8,fract(magnitude*17.)));
  light=tint*(.18+magnitude)*fade*(1.-tail*.92)*(.9+rush);
}`

export function makeSky(scene, texture, small) {
  const uniforms = {
    dust: { value: texture },
    travel: { value: 0 },
    roll: { value: 0 },
    time: { value: 0 },
    aspect: { value: 1 },
    rush: { value: 0 },
    pan: { value: new T.Vector2() },
  }
  const panel = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: flat,
      fragmentShader: clouds,
      depthTest: false,
      depthWrite: false,
    }),
  )
  panel.frustumCulled = false
  panel.renderOrder = -10
  scene.add(panel)
  const vertices = [],
    tails = [],
    brightness = []
  for (let i = 0; i < (small ? 3100 : 8800); i++) {
    const x = (Math.random() - 0.5) * 4.8,
      y = (Math.random() - 0.5) * 2.75,
      z = Math.random()
    const power = Math.random() ** 3
    vertices.push(x, y, z, x, y, z)
    tails.push(0, 1)
    brightness.push(power, power)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('tail', new T.Float32BufferAttribute(tails, 1))
  geometry.setAttribute('magnitude', new T.Float32BufferAttribute(brightness, 1))
  const stars = new T.LineSegments(
    geometry,
    new T.ShaderMaterial({
      uniforms,
      vertexShader: streaks,
      fragmentShader: `varying vec3 light;
      void main(){gl_FragColor=vec4(light,1.);}`,
      depthTest: false,
      depthWrite: false,
      blending: T.AdditiveBlending,
      transparent: false,
    }),
  )
  stars.frustumCulled = false
  stars.renderOrder = -9
  scene.add(stars)
  return (travel, roll, rush, time, aspect, x, y) => {
    uniforms.travel.value = travel
    uniforms.roll.value = roll
    uniforms.rush.value = rush
    uniforms.time.value = time
    uniforms.aspect.value = aspect
    uniforms.pan.value.set(x, y)
  }
}
