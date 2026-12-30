'use client'
import { useEffect, useRef } from 'react'
import { Arrow, Star, Resume } from './Marks'
import { github, linkedin } from '@/data/profile'
import { mountStudio } from '@/lib/studioController'

function Thread() {
  return (
    <svg className="thread" viewBox="0 0 1440 440" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <path
          id="wire"
          d="M-20 110 C140 118 115 352 297 327 S562 89 864 170 S1217 395 1281 227 C1325 111 1216 104 1221 174 S1335 278 1470 106"
        />
        <linearGradient id="beam">
          <stop stopColor="#024887" />
          <stop offset=".09" stopColor="#008dcc" />
          <stop offset=".17" stopColor="#89ffff" />
          <stop offset=".22" stopColor="#05e6ff" />
          <stop offset=".65" stopColor="#1754a5" />
          <stop offset=".81" stopColor="#00beff" />
          <stop offset=".88" stopColor="#99ffff" />
          <stop offset=".94" stopColor="#06d9f4" />
          <stop offset="1" stopColor="#073e93" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#beam)">
        <use href="#wire" strokeWidth="10" className="bloom" />
        <use href="#wire" strokeWidth="2" />
        <use href="#wire" strokeWidth="1" stroke="#b2faff" opacity=".68" />
      </g>
    </svg>
  )
}
export default function Studio() {
  const root = useRef()
  useEffect(() => mountStudio(root.current), [])
  return (
    <section className="studio" ref={root} id="hero-section" aria-label="Inside the build">
      <div className="stage">
        <div className="opening">
          <div className="earth-field" aria-hidden="true">
            <div className="planet">
              <i />
            </div>
            <div className="orbit">
              <i />
            </div>
            <div className="orbit satellite">
              <i />
            </div>
          </div>
          <div className="intro">
            <div className="role mono">
              <i />
              Software Developer
              <i />
            </div>
            <h1>
              <span>Yash</span> Bhardwaj
              <Star />
            </h1>
          </div>
          <Thread />
          <span className="coordinate mono">
            Hisar, IN <br />
            29.15° N &nbsp;75.72° E
          </span>
          <span className="coordinate right mono">
            01 &nbsp; / &nbsp; 06
            <br />
            Software · AI
          </span>
        </div>
        <div className="controls">
          <a href="#work-section" className="pill white">
            View work <Arrow dir="down-right" />
          </a>
          <a className="scroll mono" href="#inside">
            <span className="mouse" />
            Scroll to explore
          </a>
          <a href="#contact-section" className="direct">
            Contact me <Arrow />
          </a>
        </div>

        <div className="screen" id="inside" tabIndex="-1">
          <div className="inside-copy">
            <div className="mono">
              <b />
              02 &nbsp; / &nbsp; Yash Bhardwaj · Software Developer
            </div>
            <h2>
              Inside
              <br />
              the build.
            </h2>
            <p>
              I build tools that keep your files private and games that keep a roomful of players in
              sync.
            </p>
            <div className="actions">
              <a href="#work-section" className="pill">
                Selected work <Arrow dir="down-right" />
              </a>
              <Resume className="link">Download résumé</Resume>
            </div>
            <div className="social">
              <a href="#contact-section">
                Contact me <Arrow />
              </a>
              <a href={github}>
                GitHub <Arrow />
              </a>
              <a href={linkedin}>
                LinkedIn <Arrow />
              </a>
            </div>
          </div>
          <div className="sculpture">
            <div className="coil" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  )
}
