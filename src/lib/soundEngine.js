// Original, non-musical foley. Share a noise buffer, and shape its bandwidth,
// envelope and position for the particular movement on screen.
let context,
  master,
  noise,
  enabled = false,
  last = 0
let wind = []
const voices = new Set()

function stop(voice) {
  const now = context.currentTime
  voice.gain.cancelScheduledValues(now)
  voice.gain.setTargetAtTime(0, now, 0.012)
  voice.source.stop(now + 0.08)
}
export function setSound(on) {
  enabled = on
  if (!on) {
    if (context) {
      voices.forEach(stop)
      wind = []
    }
    return false
  }
  try {
    if (!context) {
      context = new AudioContext()
      master = context.createGain()
      master.gain.value = 0.6
      master.connect(context.destination)
      noise = context.createBuffer(1, context.sampleRate * 3, context.sampleRate)
      const data = noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    if (context.state === 'suspended') context.resume().catch(() => {})
  } catch {
    enabled = false
  }
  return enabled
}

function air(hz, pan, q) {
  const source = context.createBufferSource(),
    filter = context.createBiquadFilter()
  const volume = context.createGain(),
    stereo = context.createStereoPanner()
  source.buffer = noise
  source.loop = true
  filter.type = 'bandpass'
  filter.frequency.value = hz
  filter.Q.value = q
  stereo.pan.value = pan
  volume.gain.value = 0
  source.connect(filter).connect(stereo).connect(volume).connect(master)
  const voice = { source, gain: volume.gain, frequency: filter.frequency, pan: stereo.pan }
  voices.add(voice)
  source.onended = () => {
    voices.delete(voice)
    ;[source, filter, volume, stereo].forEach((node) => node.disconnect())
  }
  source.start(0, Math.random() * 2)
  return voice
}

// Drive the rush with the actual camera, even for a mid-flight opt-in.
export function flightAudio(t) {
  if (t == null || t >= 1 || !enabled || document.hidden) {
    wind.forEach(stop)
    wind = []
    return
  }
  if (!wind.length) wind = [air(95, 0, 0.88), air(550, -0.6, 0.61), air(670, 0.6, 0.55)]
  const now = context.currentTime,
    swell = Math.exp(-(((t - 0.34) * 11) ** 2)) + 0.68 * Math.exp(-(((t - 0.716) * 12) ** 2))
  const rumble = 0.45 * Math.sin(t * Math.PI) ** 2 + 0.52 * swell
  wind.forEach((v, i) => {
    v.frequency.setTargetAtTime(i ? 380 + 980 * swell + 170 * i : 62 + 119 * rumble, now, 0.064)
    v.gain.setTargetAtTime(i ? 0.39 * swell : 0.96 * rumble, now, 0.055)
    if (i) v.pan.setTargetAtTime((i === 1 ? 1 : -1) * (0.85 - t * 0.69), now, 0.075)
  })
}
function touch(hz, end, level, duration, attack, pan = 0, q = 1.1) {
  const now = context.currentTime,
    v = air(hz, pan, q)
  v.frequency.exponentialRampToValueAtTime(end, now + duration)
  v.gain.linearRampToValueAtTime(level, now + attack)
  v.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  v.source.stop(now + duration + 0.02)
}
export function sound(kind = 'tap') {
  if (!enabled || !context || document.hidden || performance.now() - last < 70) return
  last = performance.now()
  if (kind === 'project' || kind === 'enter') {
    touch(650, 100, 0.54, 0.85, 0.16, -0.2, 0.62)
    touch(160, 56, 0.88, 0.96, 0.19, 0.18)
  } else if (kind === 'hinge') {
    touch(2300, 350, 0.17, 0.53, 0.13, 0.26)
    touch(175, 95, 0.66, 0.6, 0.045, -0.08)
  } else if (kind === 'boot') {
    touch(140, 75, 0.75, 0.66, 0.025)
    touch(1150, 320, 0.12, 0.48, 0.075, 0.15)
  } else {
    touch(380, 185, 0.49, 0.125, 0.004)
    touch(kind === 'copy' ? 2900 : 1710, 650, 0.16, 0.05, 0.001, -0.12)
  }
}
