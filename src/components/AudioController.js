"use client"

import { useEffect } from 'react'
import { useStore } from '@/store/useStore'
import { soundEngine } from '@/lib/soundEngine'

export function AudioController() {
  const audioEnabled = useStore((s) => s.audioEnabled)
  const audioMutedByUser = useStore((s) => s.audioMutedByUser)
  const setAudioEnabled = useStore((s) => s.setAudioEnabled)

  // Sync Zustand state with Web Audio engine
  useEffect(() => {
    soundEngine.setEnabled(audioEnabled)
  }, [audioEnabled])

  // Auto-arm audio on first genuine user interaction (respecting explicit mute)
  useEffect(() => {
    const unlock = (e) => {
      if (e.target?.closest?.('[data-audio-toggle]')) return
      const state = useStore.getState()
      if (!state.audioEnabled && !state.audioMutedByUser) {
        setAudioEnabled(true)
      }
    }

    window.addEventListener('pointerdown', unlock, { passive: true, once: true })
    window.addEventListener('keydown', unlock, { passive: true, once: true })

    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [audioMutedByUser, setAudioEnabled])

  // Pause ambient drone when tab is hidden
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        soundEngine.setEnabled(false)
      } else if (useStore.getState().audioEnabled) {
        soundEngine.setEnabled(true)
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  // Global hover micro-tick on interactive elements (excluding chart nodes which play harmonic scale)
  useEffect(() => {
    let lastTarget = null
    const onMouseOver = (e) => {
      const target = e.target?.closest?.('a, button, [data-cursor]')
      if (!target || target === lastTarget) return
      lastTarget = target
      if (target.hasAttribute('data-no-hover-sound')) return
      soundEngine.playHoverTick()
    }
    const onMouseOut = (e) => {
      if (!lastTarget) return
      const related = e.relatedTarget?.closest?.('a, button, [data-cursor]')
      if (!related) lastTarget = null
    }

    document.addEventListener('mouseover', onMouseOver, { passive: true })
    document.addEventListener('mouseout', onMouseOut, { passive: true })
    return () => {
      document.removeEventListener('mouseover', onMouseOver)
      document.removeEventListener('mouseout', onMouseOut)
    }
  }, [])

  return null
}

export function SoundToggleButton() {
  const audioEnabled = useStore((s) => s.audioEnabled)
  const toggleAudio = useStore((s) => s.toggleAudio)

  const handleToggle = () => {
    const next = !audioEnabled
    toggleAudio()
    soundEngine.setEnabled(next)
    if (next) {
      soundEngine.playClick()
    }
  }

  return (
    <button
      type="button"
      data-audio-toggle="true"
      data-no-hover-sound="true"
      onClick={handleToggle}
      aria-label={audioEnabled ? 'Mute sound effects' : 'Enable sound effects'}
      title={audioEnabled ? 'Sound On — Click to mute' : 'Sound Off — Click to enable'}
      className={`magnetic flex items-center gap-2 border px-3 py-2 rounded-xs transition-all duration-300 cursor-none ${
        audioEnabled
          ? 'border-cyan-400/45 bg-cyan-400/10 text-cyan-300 shadow-[0_0_14px_rgba(0,240,255,0.15)]'
          : 'border-white/15 bg-white/[0.03] text-white/50 hover:text-white/85 hover:border-white/30'
      }`}
    >
      <span className="flex items-end gap-[2px] h-3" aria-hidden="true">
        {[
          { delay: '0ms', hOn: 'h-2', hOff: 'h-1' },
          { delay: '180ms', hOn: 'h-3', hOff: 'h-1' },
          { delay: '90ms', hOn: 'h-1.5', hOff: 'h-1' },
          { delay: '260ms', hOn: 'h-2.5', hOff: 'h-1' },
        ].map((bar, i) => (
          <span
            key={i}
            style={{ animationDelay: bar.delay }}
            className={`w-[2px] rounded-full transition-all duration-300 ${
              audioEnabled
                ? `${bar.hOn} bg-cyan-400 animate-pulse`
                : `${bar.hOff} bg-white/40`
            }`}
          />
        ))}
      </span>
      <span className="font-mono text-[9px] tracking-[0.2em] uppercase hidden sm:inline">
        {audioEnabled ? 'SFX' : 'MUTE'}
      </span>
    </button>
  )
}
