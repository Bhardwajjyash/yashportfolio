'use client'
import { useEffect, useRef } from 'react'
import { Arrow, Mark, Resume } from './Marks'
import { mountStudio } from '@/lib/studioController'

function StarLoader() {
  return (
    <div className="loader" aria-hidden="true">
      <div className="loader-sky" />
      <div className="eclipse">
        <svg viewBox="0 0 200 200" className="scale">
          <circle cx="100" cy="100" r="98" pathLength="120" strokeDasharray=".12 .88" />
          <circle cx="100" cy="100" r="93" pathLength="100" className="measure" />
        </svg>
        <div className="corona">
          <i />
        </div>
        <Mark />
      </div>
      <div className="loading mono">
        Loading stars <span>00%</span>
      </div>
    </div>
  )
}

function Name({ word, start }) {
  return (
    <span aria-hidden="true">
      {Array.from(word, (letter, index) => (
        <b key={index} style={{ '--index': index + start }}>
          {letter}
        </b>
      ))}
    </span>
  )
}

function Clock() {
  return (
    <span className="clock" suppressHydrationWarning>
      IST
    </span>
  )
}

export default function Studio() {
  const root = useRef()
  useEffect(() => mountStudio(root.current), [])
  return (
    <section className="studio" ref={root} id="hero-section" aria-label="Yash Bhardwaj">
      <div id="inside" />
      <div className="stage">
        <div className="cosmos" aria-hidden="true">
          <div className="poster" />
          <canvas />
          <div className="marker">
            <svg className="bearing" viewBox="-100 -100 200 200" fill="none" stroke="currentColor">
              <circle r="86" strokeWidth=".35" opacity=".65" />
              <circle r="82" pathLength="180" strokeWidth="2" strokeDasharray=".21 .79" />
              <circle r="80" pathLength="12" strokeWidth="6" strokeDasharray=".019 .981" />
              <path d="M-100 0h29M100 0H71M0 -100v29M0 100V71" strokeWidth=".5" />
              <path d="M0 -93l-2 5h4z" fill="currentColor" />
            </svg>
            <span />
          </div>
        </div>
        <div className="mask" />
        <div className="identity">
          <h1 aria-label="Yash Bhardwaj">
            <Name word="Yash" start={0} /> <Name word="Bhardwaj" start={4} />
          </h1>
          <div className="role mono">Software developer</div>
        </div>
        <div className="deck mono">
          <a className="record" href="#growth">
            <span>
              Academic growth <Arrow />
            </span>
            <strong>
              8.16 <small>CGPA</small>
            </strong>
            <span>6 semesters · 9.00 peak SGPA</span>
          </a>
          <a className="descend" href="#inside">
            Scroll to explore <i />
          </a>
          <div className="local">
            <a href="#inside">
              <i />
              Local time <Clock />
            </a>
            <button type="button" className="replay js-only">
              <svg
                aria-hidden="true"
                width="15"
                height="15"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M3 3v5h5M3.2 8a7 7 0 1 1 .2 4" />
              </svg>
              Replay intro
            </button>
          </div>
        </div>
        <div className="origin" id="origin">
          <div className="mono">About me</div>
          <h2>
            I’m Yash<span>.</span>
          </h2>
          <p>
            I’m a software developer studying IT at BPIT in New Delhi. I build tools that keep data on
            your device, games you can play with friends and computer vision projects.
          </p>
          <div className="actions">
            <a className="pill" href="#work-section">
              View work <Arrow dir="down-right" />
            </a>
            <Resume className="link">Résumé</Resume>
          </div>
        </div>
        <StarLoader />
        <button type="button" className="skip-intro mono js-only">
          Skip intro <Arrow dir="right" />
        </button>
      </div>
    </section>
  )
}
