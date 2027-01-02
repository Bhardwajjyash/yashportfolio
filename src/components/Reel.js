'use client'
import { useEffect, useRef } from 'react'
import { Arrow } from './Marks'

export default function Reel({ children, names }) {
  const root = useRef()
  useEffect(() => {
    const reel = root.current
    const stage = reel.querySelector('.hangar')
    const slides = [...reel.querySelectorAll('.feature')]
    const steps = [...reel.querySelectorAll('.selector button')]
    const wide = matchMedia(
      '(min-width: 960px) and (min-height: 620px) and (prefers-reduced-motion:no-preference)',
    )
    const abort = new AbortController(),
      options = { signal: abort.signal }
    let frame,
      start,
      distance,
      current = -1
    const count = slides.length - 1
    const clamp = (n) => Math.max(0, Math.min(n, 1))
    function paint() {
      frame = null
      if (!wide.matches || !count) return
      const progress = clamp((scrollY - start) / distance) * count
      const from = Math.floor(progress),
        t = clamp((progress - from - 0.12) / 0.76)
      const value = from + t * t * (3 - 2 * t)
      const next = Math.round(value)
      if (next !== current) {
        steps.forEach((button, i) => button.setAttribute('aria-pressed', String(i === next)))
        current = next
      }
      stage.style.setProperty('--slide', value)
      slides.forEach((slide, i) =>
        slide.style.setProperty('--offset', Math.max(-1, Math.min(1, i - value))),
      )
    }
    function schedule() {
      if (!frame && wide.matches) frame = requestAnimationFrame(paint)
    }
    function resize() {
      reel.classList.toggle('pan', wide.matches && count > 0)
      start = reel.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(stage).top)
      distance = Math.max(1, reel.offsetHeight - stage.offsetHeight)
      schedule()
    }
    function move(i, behavior) {
      if (!wide.matches || !count) return
      scrollTo({ top: start + (distance * i) / count, behavior })
    }
    steps.forEach((button, i) => button.addEventListener('click', () => move(i, 'smooth'), options))
    slides.forEach((slide, i) =>
      slide.addEventListener(
        'focusin',
        (e) => {
          if (e.target.matches(':focus-visible')) move(i, 'instant')
        },
        options,
      ),
    )
    slides.forEach((slide) => {
      const artwork = slide.querySelector('.art-link')
      function tilt(e) {
        if (e.pointerType !== 'mouse' || !wide.matches) return
        const box = artwork.getBoundingClientRect()
        artwork.style.setProperty('--mx', (e.clientX - box.left) / box.width - 0.5)
        artwork.style.setProperty('--my', (e.clientY - box.top) / box.height - 0.5)
      }
      artwork.addEventListener('pointermove', tilt, options)
      artwork.addEventListener(
        'pointerleave',
        () => {
          artwork.style.removeProperty('--mx')
          artwork.style.removeProperty('--my')
        },
        options,
      )
    })
    const observer = new ResizeObserver(resize)
    observer.observe(reel)
    window.addEventListener('scroll', schedule, { passive: true, ...options })
    window.addEventListener('resize', resize, options)
    wide.addEventListener('change', resize, options)
    resize()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      abort.abort()
    }
  }, [])
  return (
    <div ref={root} className="reel" style={{ '--steps': names.length - 1 }}>
      <div className="hangar">
        <div className="index-line">
          <h2 id="work-title">
            <span className="mono">01 / </span> Selected work
          </h2>
          <div className="selector" role="group" aria-label="Featured projects">
            {names.map((name, i) => (
              <button key={name} className="mono" type="button" aria-label={'Show ' + name}>
                0{i + 1} <span>{name}</span>
              </button>
            ))}
          </div>
          <a className="mono" href="#archive">
            Archive <Arrow dir="down" />
          </a>
        </div>
        <div className="panels">{children}</div>
      </div>
    </div>
  )
}
