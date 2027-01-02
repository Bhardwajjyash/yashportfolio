'use client'
import { useEffect, useRef, useState } from 'react'
import { networks, email } from '@/data/profile'
import { Arrow, Chapter, Mark, Resume } from './Marks'
import { sound } from '@/lib/soundEngine'
export default function Contact() {
  const [status, setStatus] = useState('Copy email'),
    [time, setTime] = useState('')
  const link = useRef(),
    timer = useRef()
  useEffect(() => {
    const format = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
    })
    const update = () => setTime(format.format(new Date()) + ' IST')
    const start = setTimeout(update, 0),
      tick = setInterval(update, 30000)
    return () => {
      clearTimeout(timer.current)
      clearTimeout(start)
      clearInterval(tick)
    }
  }, [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setStatus('Email copied')
      sound('copy')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(link.current)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      setStatus('Email selected. Copy manually.')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('Copy email'), 3000)
  }
  return (
    <footer className="block contact" id="contact-section">
      <div className="between">
        <Chapter index="04">Contact</Chapter>
        <span className="mono">Local time &nbsp; {time}</span>
      </div>
      <h2>
        Get in
        <br />
        touch<span>.</span>
      </h2>
      <svg className="signature" aria-hidden="true" viewBox="0 0 600 480" fill="none">
        <path
          d="M600 32C468 38 516 215 409 214L329 214L328 333C430 373 463 233 341 250C455 222 386 117 330 145L227 267L173 125C87 185 171 275 227 267L226 337C226 415 47 397 0 469"
          stroke="currentColor"
          strokeWidth="5"
          pathLength="1"
          strokeLinecap="round"
        />
      </svg>
      <div className="actions">
        <a ref={link} className="email" href={'mailto:' + email}>
          {email}
        </a>
        <button className="outline js-only" onClick={copy} data-copy="" aria-live="polite">
          {status}
        </button>
      </div>
      <div className="foot between">
        <Mark />
        <div className="social">
          {Object.entries(networks).map(([label, url]) => (
            <a key={label} href={url} className="link">
              {label}
              <Arrow />
            </a>
          ))}
          <Resume />
        </div>
        <a href="#top">
          Back to top <Arrow dir="up" />
        </a>
      </div>
    </footer>
  )
}
