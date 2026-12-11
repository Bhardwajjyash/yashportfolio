"use client"

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], .magnetic, .skill-chip, [data-cursor]'

export default function CustomCursor() {
  const ringRef = useRef(null)
  const dotRef = useRef(null)
  const [cursorLabel, setCursorLabel] = useState('')

  useEffect(() => {
    const ring = ringRef.current
    const dot = dotRef.current
    if (!ring || !dot) return

    const ringX = gsap.quickTo(ring, 'x', { duration: 0.24, ease: 'power3.out' })
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.24, ease: 'power3.out' })
    const dotX = gsap.quickTo(dot, 'x', { duration: 0.04, ease: 'none' })
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.04, ease: 'none' })

    let activeTarget = null

    const onMouseMove = (e) => {
      ringX(e.clientX)
      ringY(e.clientY)
      dotX(e.clientX)
      dotY(e.clientY)
    }

    const onMouseOver = (e) => {
      const target = e.target?.closest?.(INTERACTIVE_SELECTOR)
      if (!target || target === activeTarget) return
      activeTarget = target

      const label = target.getAttribute('data-cursor') || ''
      setCursorLabel(label)

      gsap.to(ring, {
        scale: label ? 2.1 : 1.5,
        rotate: label ? 0 : 45,
        borderRadius: label ? '9999px' : '0%',
        borderColor: '#00f0ff',
        backgroundColor: label ? 'rgba(0, 240, 255, 0.12)' : 'transparent',
        boxShadow: '0 0 18px rgba(0, 240, 255, 0.45)',
        duration: 0.28,
        ease: 'back.out(1.7)',
      })

      gsap.to(dot, {
        scale: label ? 0 : 2.5,
        opacity: label ? 0 : 1,
        backgroundColor: 'transparent',
        border: '1px solid #ffffff',
        duration: 0.25,
      })
    }

    const onMouseOut = (e) => {
      if (!activeTarget) return
      const related = e.relatedTarget?.closest?.(INTERACTIVE_SELECTOR)
      if (related === activeTarget) return
      if (related) {
        activeTarget = related
        const label = related.getAttribute('data-cursor') || ''
        setCursorLabel(label)
        return
      }

      activeTarget = null
      setCursorLabel('')

      gsap.to(ring, {
        scale: 1,
        rotate: 0,
        borderRadius: '50%',
        borderColor: 'rgba(0, 240, 255, 0.4)',
        backgroundColor: 'transparent',
        boxShadow: '0 0 0px transparent',
        duration: 0.28,
        ease: 'power2.out',
      })

      gsap.to(dot, {
        scale: 1,
        opacity: 1,
        backgroundColor: '#00f0ff',
        border: 'none',
        duration: 0.25,
      })
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    document.addEventListener('mouseover', onMouseOver, { passive: true })
    document.addEventListener('mouseout', onMouseOut, { passive: true })

    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseover', onMouseOver)
      document.removeEventListener('mouseout', onMouseOut)
    }
  }, [])

  return (
    <>
      <div
        ref={ringRef}
        className="fixed top-0 left-0 w-8 h-8 rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 hidden md:flex justify-center items-center backdrop-blur-[1px]"
        style={{ border: '1px solid rgba(0, 240, 255, 0.4)' }}
      >
        {!cursorLabel ? (
          <>
            <div className="absolute w-full h-[1px] bg-cyan/25" />
            <div className="absolute h-full w-[1px] bg-cyan/25" />
          </>
        ) : (
          <span className="font-mono text-[5.5px] tracking-[0.18em] text-cyan-300 font-bold uppercase select-none">
            {cursorLabel}
          </span>
        )}
      </div>
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 hidden md:block"
        style={{ backgroundColor: '#00f0ff', boxShadow: '0 0 10px #00f0ff' }}
      />
    </>
  )
}