'use client'
import { useState } from 'react'
import { SEMESTER_DATA, YEARLY_DATA, GRADE_DISTRIBUTION, CORE_DISTINCTIONS } from '@/data/academics'
export default function AcademicGrowthChart() {
  const [metric, set] = useState('SGPA')
  const year = metric === 'Annual'
  const rows = year ? YEARLY_DATA : SEMESTER_DATA
  const value = (row) => (year ? row.gpa : row[metric.toLowerCase()])
  return (
    <details className="grades">
      <summary>Academic record · 8.16 CGPA</summary>
      <div className="actions js-only">
        {['SGPA', 'CGPA', 'Annual'].map((m) => (
          <button key={m} aria-pressed={m === metric} onClick={() => set(m)}>
            {m}
          </button>
        ))}
      </div>
      <div className="bars">
        {rows.map((row) => (
          <div key={row.short}>
            <span className="mono">{row.short}</span>
            <i style={{ '--value': value(row) * 10 + '%' }} />
            <strong>{value(row).toFixed(2)}</strong>
            <span>
              {row.marks} marks · {row.credits} credits · {row.percentage}
            </span>
          </div>
        ))}
      </div>
      <p>154 credits earned · 9.00 peak SGPA</p>
      <p>{GRADE_DISTRIBUTION.map((g) => g.count + ' × ' + g.grade).join(' · ')}</p>
      <details>
        <summary>Subject distinctions</summary>
        {CORE_DISTINCTIONS.map((c) => (
          <p className="between" key={c.subject}>
            {c.subject}
            <strong>{c.grade}</strong>
          </p>
        ))}
      </details>
    </details>
  )
}
