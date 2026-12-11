"use client"

/**
 * Procedural Web Audio synthesizer for tactile UI feedback and subtle cosmic ambience.
 * Uses pure Web Audio API (no external audio assets) with strict gain caps and throttling.
 */
class SoundEngine {
  constructor() {
    this.ctx = null
    this.masterGain = null
    this.ambientNodes = null
    this.enabled = false
    this.lastHoverAt = 0
    this.lastNodeAt = 0
  }

  _ensureContext() {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return null
      this.ctx = new AudioCtx()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = 0.85
      this.masterGain.connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  setEnabled(nextEnabled) {
    this.enabled = Boolean(nextEnabled)
    if (this.enabled) {
      this._ensureContext()
      this._startAmbient()
    } else {
      this._stopAmbient()
    }
  }

  _startAmbient() {
    const ctx = this._ensureContext()
    if (!ctx || this.ambientNodes) return

    const now = ctx.currentTime
    const ambGain = ctx.createGain()
    ambGain.gain.setValueAtTime(0.0001, now)
    ambGain.gain.exponentialRampToValueAtTime(0.018, now + 1.4)

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(240, now)

    // Warm A1 + E2 space drone
    const osc1 = ctx.createOscillator()
    osc1.type = 'sine'
    osc1.frequency.setValueAtTime(55, now)

    const osc2 = ctx.createOscillator()
    osc2.type = 'triangle'
    osc2.frequency.setValueAtTime(82.41, now)

    const osc2Gain = ctx.createGain()
    osc2Gain.gain.value = 0.25

    // Slow LFO breathing on filter cutoff
    const lfo = ctx.createOscillator()
    lfo.type = 'sine'
    lfo.frequency.setValueAtTime(0.11, now)
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 90

    lfo.connect(lfoGain)
    lfoGain.connect(filter.frequency)

    osc1.connect(filter)
    osc2.connect(osc2Gain)
    osc2Gain.connect(filter)
    filter.connect(ambGain)
    ambGain.connect(this.masterGain)

    osc1.start(now)
    osc2.start(now)
    lfo.start(now)

    this.ambientNodes = { osc1, osc2, lfo, ambGain }
  }

  _stopAmbient() {
    if (!this.ambientNodes || !this.ctx) return
    const { osc1, osc2, lfo, ambGain } = this.ambientNodes
    const now = this.ctx.currentTime
    try {
      ambGain.gain.cancelScheduledValues(now)
      ambGain.gain.setValueAtTime(Math.max(ambGain.gain.value, 0.0001), now)
      ambGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45)
      setTimeout(() => {
        try {
          osc1.stop()
          osc2.stop()
          lfo.stop()
          osc1.disconnect()
          osc2.disconnect()
          lfo.disconnect()
        } catch {
          // Ignore already stopped oscillators
        }
      }, 500)
    } catch {
      // Ignore cleanup errors
    }
    this.ambientNodes = null
  }

  /** Feather-light glassy hover tick */
  playHoverTick() {
    if (!this.enabled) return
    const nowMs = performance.now()
    if (nowMs - this.lastHoverAt < 55) return
    this.lastHoverAt = nowMs

    const ctx = this._ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(980, now)
    osc.frequency.exponentialRampToValueAtTime(1420, now + 0.028)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(0.016, now + 0.004)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032)

    osc.connect(gain)
    gain.connect(this.masterGain)

    osc.start(now)
    osc.stop(now + 0.036)
  }

  /** Crisp tactile click */
  playClick() {
    if (!this.enabled) return
    const ctx = this._ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(480, now)
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.045)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(0.038, now + 0.003)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05)

    osc.connect(gain)
    gain.connect(this.masterGain)

    osc.start(now)
    osc.stop(now + 0.055)
  }

  /** Ascending pentatonic chime mapped to Semester 1..6 nodes */
  playNodeInspect(index = 0) {
    if (!this.enabled) return
    const nowMs = performance.now()
    if (nowMs - this.lastNodeAt < 70) return
    this.lastNodeAt = nowMs

    const ctx = this._ensureContext()
    if (!ctx) return

    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5] // C5 D5 E5 G5 A5 C6
    const freq = scale[Math.max(0, Math.min(scale.length - 1, index))]

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(0.028, now + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19)

    osc.connect(gain)
    gain.connect(this.masterGain)

    osc.start(now)
    osc.stop(now + 0.2)
  }

  /** Holographic whoosh + warm boot chord when opening the 3D MacBook preview */
  playModalOpen() {
    if (!this.enabled) return
    const ctx = this._ensureContext()
    if (!ctx) return

    const now = ctx.currentTime

    // Filtered noise sweep
    const bufferSize = Math.floor(ctx.sampleRate * 0.45)
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1
    }

    const noise = ctx.createBufferSource()
    noise.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = 1.8
    filter.frequency.setValueAtTime(240, now)
    filter.frequency.exponentialRampToValueAtTime(1800, now + 0.42)

    const noiseGain = ctx.createGain()
    noiseGain.gain.setValueAtTime(0.0001, now)
    noiseGain.gain.linearRampToValueAtTime(0.032, now + 0.14)
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45)

    noise.connect(filter)
    filter.connect(noiseGain)
    noiseGain.connect(this.masterGain)
    noise.start(now)

    // Subtle harmonic chime
    ;[440, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + 0.08 + idx * 0.07)

      gain.gain.setValueAtTime(0.0001, now + 0.08 + idx * 0.07)
      gain.gain.linearRampToValueAtTime(0.025, now + 0.11 + idx * 0.07)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6 + idx * 0.07)

      osc.connect(gain)
      gain.connect(this.masterGain)
      osc.start(now + 0.08 + idx * 0.07)
      osc.stop(now + 0.68 + idx * 0.07)
    })
  }

  /** Smooth descending sweep when closing 3D MacBook preview */
  playModalClose() {
    if (!this.enabled) return
    const ctx = this._ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(580, now)
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.25)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(0.03, now + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26)

    osc.connect(gain)
    gain.connect(this.masterGain)
    osc.start(now)
    osc.stop(now + 0.28)
  }

  /** Soft mechanical keycap tap inside the terminal */
  playKeystroke() {
    if (!this.enabled) return
    const ctx = this._ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'square'
    osc.frequency.setValueAtTime(1350 + Math.random() * 250, now)
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.018)

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 1600

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(0.015, now + 0.002)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)
    osc.start(now)
    osc.stop(now + 0.024)
  }

  /** Terminal command execution feedback */
  playTerminalResult(success = true) {
    if (!this.enabled) return
    const ctx = this._ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    if (success) {
      osc.frequency.setValueAtTime(587.33, now)
      osc.frequency.setValueAtTime(880, now + 0.06)
    } else {
      osc.frequency.setValueAtTime(240, now)
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.14)
    }

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(0.028, now + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18)

    osc.connect(gain)
    gain.connect(this.masterGain)
    osc.start(now)
    osc.stop(now + 0.2)
  }

  /** Subtle navigation whoosh on section jumps */
  playSectionJump() {
    if (!this.enabled) return
    const ctx = this._ensureContext()
    if (!ctx) return

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(160, now)
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.18)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(0.022, now + 0.04)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22)

    osc.connect(gain)
    gain.connect(this.masterGain)
    osc.start(now)
    osc.stop(now + 0.24)
  }
}

export const soundEngine = new SoundEngine()
