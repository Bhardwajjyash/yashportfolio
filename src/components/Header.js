'use client'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Mark, Arrow, Resume } from './Marks'
import { sound, setSound } from '@/lib/soundEngine'

const links = [
  ['Work', 'work-section'],
  ['About', 'specs-section'],
  ['Growth', 'growth'],
  ['Contact', 'contact-section'],
]
export default function Header() {
  const menu = useRef(),
    header = useRef(),
    progress = useRef()
  const [on, toggle] = useState(false)
  const path = usePathname()
  const [command, change] = useState('')
  const [answer, reply] = useState('')
  const input = useRef()
  function execute(e) {
    e.preventDefault()
    const key = command.toLowerCase().trim()
    const actions = {
      'get resume': 'resume',
      'wget resume.pdf': 'resume',
      'download resume.pdf': 'resume',
      work: 'work-section',
      about: 'specs-section',
      growth: 'growth',
      contact: 'contact-section',
    }
    if (key === 'clear') {
      reply('')
      change('')
      return
    }
    if (key === 'whoami') {
      reply('Yash Bhardwaj · Software Developer · B.Tech IT · 8.16 CGPA')
      return
    }
    if (Object.hasOwn(actions, key)) {
      const a = actions[key] === 'resume' ? 'a[download]' : 'a[href$="#' + actions[key] + '"]'
      menu.current.querySelector(a).click()
      return
    }
    reply('Try whoami, work, about, growth, contact, get resume or clear.')
  }
  useEffect(() => {
    function shortcut(e) {
      if (
        e.key !== '?' ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.repeat ||
        document.querySelector('dialog[open]') ||
        e.target.closest('input,textarea,select,[contenteditable]')
      )
        return
      e.preventDefault()
      menu.current.showModal()
      input.current.focus()
    }
    document.addEventListener('keydown', shortcut)
    return () => document.removeEventListener('keydown', shortcut)
  }, [])
  useEffect(() => {
    const update = () => {
      const full = document.documentElement.scrollHeight - innerHeight
      progress.current.style.transform = 'scaleX(' + (full > 0 ? scrollY / full : 0) + ')'
      header.current.classList.toggle('scrolled', scrollY > 20 || path !== '/')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [path])
  useEffect(() => {
    const click = (e) => {
      const el = e.target.closest('a,button,summary')
      if (!el || el.closest('.audio, [data-copy]')) return
      if (el.closest('dialog') === menu.current && !el.closest('form')) menu.current.close()
      sound(el.closest('[data-case]') ? 'project' : 'tap')
    }
    const visibility = () => {
      if (document.hidden) setSound(false)
      else if (on) setSound(true)
    }
    document.addEventListener('click', click)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      document.removeEventListener('click', click)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [on])
  return (
    <>
      <header ref={header} className="top">
        <Link className="home" href="/#top">
          <Image src="/yash.webp" width={44} height={44} alt="" />
          <span>
            Yash Bhardwaj <small>Software developer</small>
          </span>
          <b className="visually-hidden">Home</b>
        </Link>
        <nav aria-label="Main">
          {links.map(([label, id], i) => (
            <a key={id} className="link" href={'/#' + id}>
              <span className="mono" aria-hidden="true">
                0{i + 1}
              </span>
              {label}
            </a>
          ))}
        </nav>
        <div className="tools">
          <button
            className="audio js-only"
            type="button"
            aria-pressed={on}
            onClick={() => {
              const next = !!setSound(!on)
              toggle(next)
              if (next) sound('enter')
            }}
          >
            <span className="wave" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
            Sound {on ? 'on' : 'off'}
          </button>
          <Resume className="outline" />
          <button
            className="burger js-only"
            aria-label="Open navigation"
            aria-haspopup="dialog"
            onClick={() => menu.current.showModal()}
          >
            <span />
            <span />
          </button>
        </div>
        <div className="progress" ref={progress} />
      </header>
      <dialog
        ref={menu}
        aria-label="Site menu"
        onClose={() => {
          reply('')
          change('')
        }}
      >
        <div className="between">
          <Mark />
          <button aria-label="Close menu">Close ×</button>
        </div>
        <nav>
          {links.map(([label, id]) => (
            <a key={id} href={'/#' + id}>
              {label}
              <Arrow />
            </a>
          ))}
          <Resume />
        </nav>
        <form className="command" onSubmit={execute}>
          <input
            ref={input}
            aria-label="Portfolio command"
            placeholder="Type help for shortcuts"
            value={command}
            onChange={(e) => change(e.target.value)}
          />
          <button type="submit" aria-label="Run command">
            <Arrow dir="right" />
          </button>
        </form>
        <p role="status">{answer}</p>
      </dialog>
      <noscript>
        <style>
          {'.js-only{display:none!important}.top nav{display:flex!important}.top .tools{display:none}'}
        </style>
      </noscript>
    </>
  )
}
