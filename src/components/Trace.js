'use client'
import { useEffect, useRef, useState } from 'react'
import { Arrow, Chapter } from './Marks'
import { sound } from '@/lib/soundEngine'

const steps = [
  [
    'React',
    'Send a guess',
    'A player enters a guess. The browser sends the room ID and answer together. It leaves the points calculation to the server, so every player follows the same clock.',
  ],
  [
    'Socket.IO',
    'Find the room',
    'The submit_guess event carries the answer to the server with the player’s socket identity. A persistent connection lets the server push results back, but it also needs a way to resync a returning player.',
  ],
  [
    'Redis',
    'Check the round',
    'The game reads the active round, trims spaces and compares a lowercase guess against accepted answers. The list of correct players helps catch repeat guesses. The round expires shortly after the timer ends.',
  ],
  [
    'PostgreSQL',
    'Add points',
    'The engine rewards time remaining and placement. Prisma increments the participant’s score in PostgreSQL. This write takes a trip to the database, but the total survives the short-lived round.',
  ],
  [
    'Socket.IO',
    'Tell the room',
    'The server broadcasts player_guessed_correctly to the room and sends guess_result to the player. Separating those events lets the room see the score without revealing the answer to everyone.',
  ],
]
export function points(seconds, place = 1) {
  const speed = Math.floor((seconds / 30) * 50)
  return Math.floor((speed + Math.max(0, 50 - place * 10) + 10) / 10)
}
export default function Trace({ compact = false }) {
  const [index, setIndex] = useState(0),
    [running, play] = useState(false),
    [seconds, setSeconds] = useState(18)
  const timer = useRef()
  function select(i) {
    clearInterval(timer.current)
    play(false)
    setIndex(i)
    sound('step')
  }
  function run() {
    if (running) {
      select(index)
      return
    }
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) {
      select(4)
      return
    }
    play(true)
    setIndex(0)
    let i = 0
    timer.current = setInterval(() => {
      setIndex(++i)
      if (i === 4) {
        clearInterval(timer.current)
        play(false)
      }
    }, 750)
  }
  useEffect(() => () => clearInterval(timer.current), [])
  return (
    <section id="under-the-hood" className="block trace">
      {!compact && <Chapter index="04">Engineering</Chapter>}
      <h2 className="headline">
        Under the hood<span>.</span>
      </h2>
      <div className="demo">
        <h3>
          One guess.
          <br />
          Five steps.
        </h3>
        <div>
          <p>
            Follow a correct answer through BhejaFry. Imagine you’re first to solve a 30-second round.
            How much time is left?
          </p>
          <label className="time-label js-only">
            <span className="mono">Time left</span>
            <input
              type="range"
              min="1"
              max="30"
              value={seconds}
              aria-label="Seconds remaining"
              onChange={(e) => setSeconds(Number(e.target.value))}
            />
            <span>{seconds}s</span>
          </label>
        </div>
        <div className="play js-only">
          <div className="score">
            +{points(seconds)} <small>points</small>
          </div>
          <button className="pill white js-only" onClick={run}>
            {running ? 'Pause' : index === 4 ? 'Replay guess' : 'Trace guess'} <Arrow dir="right" />
          </button>
        </div>
      </div>
      <div className="track js-only" style={{ '--pct': index / 4 }}>
        {steps.map(([tech, title], i) => (
          <button
            key={title}
            aria-pressed={index === i}
            className={i <= index ? 'passed' : ''}
            onClick={() => select(i)}
          >
            <span className="station mono">0{i + 1}</span>
            <span>{tech}</span>
            <small>{title}</small>
          </button>
        ))}
      </div>
      <div className="explain js-only" aria-live="polite" aria-atomic="true">
        <h3>{steps[index][1]}</h3>
        <p>{steps[index][2]}</p>
      </div>
      <details>
        <summary>Read all five steps</summary>
        <ol>
          {steps.map(([tech, title, body]) => (
            <li key={title}>
              <strong>
                {title} · {tech}
              </strong>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </details>
    </section>
  )
}
