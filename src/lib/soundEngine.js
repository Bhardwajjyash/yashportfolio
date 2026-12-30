// Short, monophonic UI transients. Only an explicit opt-in creates a context.
let context,
  voice,
  enabled = false,
  last = 0
const effects = {
  tap: [480, 230, 0.085, 0.05],
  hinge: [135, 61, 0.26, 0.075],
  enter: [330, 710, 0.31, 0.032],
  project: [210, 440, 0.18, 0.048],
  copy: [680, 1010, 0.13, 0.04],
  step: [410, 285, 0.12, 0.046],
}
function fade() {
  if (!voice) return
  const now = context.currentTime
  voice.gain.gain.cancelScheduledValues(now)
  voice.gain.gain.setTargetAtTime(0, now, 0.006)
  voice.osc.stop(now + 0.035)
  voice = null
}
export function setSound(on) {
  enabled = on
  if (!on) {
    fade()
    return
  }
  try {
    context ??= new AudioContext()
    if (context.state === 'suspended') context.resume().catch(() => {})
  } catch {
    enabled = false
  }
  return enabled
}
export function sound(kind = 'tap') {
  if (!enabled || !context || document.hidden || performance.now() - last < 55) return
  last = performance.now()
  fade()
  const [start, end, length, level] = effects[kind] || effects.tap
  const now = context.currentTime,
    osc = context.createOscillator(),
    gain = context.createGain()
  osc.type = kind === 'hinge' ? 'triangle' : 'sine'
  osc.frequency.setValueAtTime(start, now)
  osc.frequency.exponentialRampToValueAtTime(end, now + length)
  gain.gain.setValueAtTime(0, now)
  gain.gain.linearRampToValueAtTime(level, now + 0.006)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + length)
  osc.connect(gain).connect(context.destination)
  osc.onended = () => {
    gain.disconnect()
    osc.disconnect()
    if (voice?.osc === osc) voice = null
  }
  voice = { osc, gain }
  osc.start()
  osc.stop(now + length + 0.01)
}
