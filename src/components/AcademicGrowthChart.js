'use client'
import { useState } from 'react'
import { SEMESTER_DATA, YEARLY_DATA, GRADE_DISTRIBUTION, CORE_DISTINCTIONS } from '@/data/academics'
import { Chapter } from './Marks'

const metrics = ['CGPA', 'SGPA', 'Annual GPA']
const marks = [6, 7, 8, 9, 10]
const y = (value) => (10 - value) * 25

function curve(points) {
  const step = 100 / (points.length - 1)
  return points.reduce((path, n, i) => {
    if (!i) return 'M0 ' + y(n)
    const x = step * i
    const a = points[i - 1],
      b = points[i - 2] ?? a,
      c = points[i + 1] ?? n
    const left = Math.min(a - b, n - a),
      right = Math.min(n - a, c - n)
    return (
      path +
      ' C' +
      (x - (step * 2) / 3) +
      ' ' +
      y(a + left / 3) +
      ' ' +
      (x - step / 3) +
      ' ' +
      y(n - right / 3) +
      ' ' +
      x +
      ' ' +
      y(n)
    )
  }, '')
}

export default function AcademicGrowthChart() {
  const [metric, set] = useState(metrics[0])
  const [index, select] = useState(null)
  const annual = metric === metrics[2]
  const rows = annual ? YEARLY_DATA : SEMESTER_DATA
  const values = rows.map((row) => (annual ? row.gpa : row[metric.toLowerCase()]))
  const path = curve(values)
  const active = index ?? rows.length - 1
  const current = rows[active]
  return (
    <section id="growth" className="grades block" aria-labelledby="growth-title">
      <Chapter index="03">Academics · BPIT, New Delhi</Chapter>
      <div className="graph-title">
        <h2 id="growth-title">
          Academic growth<span>.</span>
        </h2>
        <div className="metrics js-only">
          {metrics.map((m) => (
            <button
              type="button"
              key={m}
              aria-pressed={m === metric}
              onClick={() => {
                select(null)
                set(m)
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
      <p className="growth-facts">
        My CGPA rose each semester, from <b>6.64</b> to <b>8.16</b>. I earned 154 credits and reached a
        peak SGPA of <b>9.00</b>.
      </p>
      <div className="plot" key={metric}>
        {marks.map((n) => (
          <div className="ruler" key={n} style={{ top: y(n) + '%' }}>
            <span>{n}</span>
          </div>
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="under" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#02e2ff" stopOpacity=".37" />
              <stop offset="1" stopColor="#0388da" stopOpacity=".02" />
            </linearGradient>
          </defs>
          <path d={path + ' L100 100 H0 Z'} fill="url(#under)" />
          <path
            d={path}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {rows.map((r, i) => (
          <button
            type="button"
            className="point"
            key={r.short}
            style={{ left: (i * 100) / (rows.length - 1) + '%', '--y': y(values[i]) }}

            aria-pressed={i === active}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') select(i)
            }}
            onClick={() => select(i)}
            onFocus={() => select(i)}
          >
            <strong>{values[i].toFixed(2)}</strong>
            <i />
            <span className="mono">{r.short}</span>
            <b className="visually-hidden">
              {r.label} {metric}
            </b>
          </button>
        ))}
      </div>
      <div className="readout" aria-live="polite" aria-atomic="true">
        <strong>{current.label}</strong>
        <span>{current.marks} marks</span>
        <span>{current.percentage}</span>
        <span>{current.subjects} subjects</span>
        <span>{current.credits} credits</span>
      </div>
      <details>
        <summary>Grades and subject distinctions</summary>
        <div className="breakdown">
          <div>
            {GRADE_DISTRIBUTION.map((g) => (
              <p className="grade" key={g.grade}>
                <b>{g.grade}</b>
                <i style={{ '--pct': g.width + '%' }} />
                {g.count}
              </p>
            ))}
          </div>
          <div>
            {CORE_DISTINCTIONS.map((c) => (
              <p className="between" key={c.subject}>
                {c.subject}
                <strong>{c.grade}</strong>
              </p>
            ))}
          </div>
        </div>
      </details>
    </section>
  )
}
