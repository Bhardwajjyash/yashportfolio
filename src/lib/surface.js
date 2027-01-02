// The surface maps contain display values. Keep city lights and cloud cover
// independent of the camera, including through the turn towards northern India.
export const surfaceVertex = `
varying vec3 localNormal, eyeNormal, view;
varying vec2 mapUV;
void main(){
  mapUV = uv;
  localNormal=normal;
  eyeNormal=normalMatrix*normal;
  vec4 v=modelViewMatrix*vec4(position,1.);
  view=-v.xyz;
  gl_Position=projectionMatrix*v;
}`

export const surfaceFragment = `
varying vec3 localNormal, eyeNormal, view;
varying vec2 mapUV;
uniform sampler2D day, night, clouds;
uniform vec3 sun;
uniform float time;
void main() {
  vec3 n=normalize(localNormal);
  float incidence=dot(n,sun);
  float lit=smoothstep(-.115,.115,incidence);
  float daylight=sqrt(max(0.,incidence));
  float edge=1.-clamp(dot(normalize(view),normalize(eyeNormal)),0.,1.);
  vec3 land=texture2D(day,mapUV).rgb;
  float bulbs=texture2D(night,mapUV).r;
  vec2 drift=mapUV-vec2(time*.00012,0.);
  float vapour=texture2D(clouds,drift).r;
  float shadow=texture2D(clouds,drift+vec2(.002,.001)).r;
  vec3 surface=land*vec3(.96,1.04,1.13);
  surface*=1.-shadow*.46;
  surface=mix(surface,vec3(1.,.995,.98),min(.95,vapour*1.47));
  surface=surface*(.32+.75*daylight)+vec3(.027,.089,.16);
  surface+=vec3(.56,.17,.025)*exp(-abs(incidence)*11.)*.55;
  vec3 dark=vec3(.006,.018,.052)+land*vec3(.095,.13,.185)+vapour*vec3(.065,.105,.156);
  dark+=vec3(1.,.68,.30)*pow(bulbs,1.8)*3.95*(1.-vapour*.38);
  vec3 color=mix(dark,surface,lit);
  color+=vec3(.13,.53,.95)*pow(edge,3.)*(.62+.56*lit);
  color+=vec3(.65,.9,1.)*pow(edge,12.)*(.48+.54*lit);
  gl_FragColor=vec4(color,1.);
}`

export const rimFragment = `
varying vec3 localNormal, eyeNormal, view;
uniform vec3 sun;
void main(){
  float exposure=clamp(.55+dot(normalize(localNormal),sun),.14,1.);
  float edge=abs(dot(normalize(view),normalize(eyeNormal)));
  float density=smoothstep(0.,.42,edge)*exp((edge-.467)*26.);
  gl_FragColor=vec4(vec3(.10,.48,1.)*density*(1.15+exposure),1.);
}`
