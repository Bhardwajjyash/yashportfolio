'use client'
import { useState } from 'react'
import { Arrow } from './Marks'
const sample = [
  ['00001', 'Books', 'Paid'],
  ['00002', 'Art', 'Pending'],
  ['00001', 'Books', 'Paid'],
  ['00003', 'Music', 'Paid'],
  ['00004', 'Books', 'Pending'],
]
export default function Cleanup() {
  const [stage, setStage] = useState(0)
  const rows = sample.filter(
    ([id, , status], i) =>
      (stage === 0 || sample.findIndex((r) => r[0] === id) === i) && (stage < 2 || status === 'Paid'),
  )
  const csv = ['Order ID,Category,Status', ...rows.map((r) => r.join(','))].join('\r\n')
  return (
    <section className="cleanup js-only" id="sample">
      <h3>Try a small dataset</h3>
      <p>Run the same rules on five example rows.</p>
      <div className="actions">
        {['Import', 'Deduplicate', 'Paid only'].map((label, i) => (
          <button key={label} aria-pressed={stage === i} onClick={() => setStage(i)}>
            {i + 1}. {label}
          </button>
        ))}
      </div>
      <table>
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Category</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([id, category, status], i) => (
            <tr key={id + i}>
              <td>{id}</td>
              <td>{category}</td>
              <td>{status}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="between">
        <span aria-live="polite">{rows.length} rows</span>
        <a
          download="rowtwine-example.csv"
          href={'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)}
        >
          Export CSV <Arrow dir="down" />
        </a>
      </div>
    </section>
  )
}
